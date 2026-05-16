# backend/train_model.py
# ─────────────────────────────────────────────────────────────────────────────
# Trains MatchNet with soft label regression (MSELoss).
#
# Labels are ATS scores normalized to [0.05, 0.95] — the model learns
# degree of match, not just yes/no.
# ─────────────────────────────────────────────────────────────────────────────

import os
import torch
import torch.nn as nn
import torch.nn.functional as F
import pandas as pd
import numpy as np
from sklearn.metrics import f1_score, mean_absolute_error

from model import MatchNet, get_normalized_embedding, INPUT_DIM

# ── Hyperparameters ───────────────────────────────────────────────────────────
BATCH_SIZE    = 64
EPOCHS        = 80        # more room to converge
LR            = 3e-4
PATIENCE      = 15        # more patience — regression needs longer to stabilize
MIXUP_ALPHA   = 0.2
GRAD_CLIP     = 1.0
DROPOUT       = 0.2
COSINE_WEIGHT = 0.30      # increased from 0.15 — pushes good/poor matches further apart
MODEL_PATH    = "models/matchnet.pt"
TRAIN_CSV     = "../data/labeled_pairs.csv"
VAL_CSV       = "../data/labeled_pairs_val.csv"

os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)


def mixup_batch(r, j, l, alpha=0.2):
    if alpha <= 0:
        return r, j, l
    lam = np.random.beta(alpha, alpha)
    idx = torch.randperm(r.size(0), device=r.device)
    return (
        F.normalize(lam * r + (1 - lam) * r[idx], p=2, dim=1),
        F.normalize(lam * j + (1 - lam) * j[idx], p=2, dim=1),
        lam * l + (1 - lam) * l[idx],
    )


def build_embeddings(texts, tag):
    embs = []
    for i, t in enumerate(texts):
        embs.append(get_normalized_embedding(str(t)))
        if (i + 1) % 100 == 0 or (i + 1) == len(texts):
            print(f"  [{tag}] {i+1}/{len(texts)}", end="\r")
    print()
    return torch.stack(embs)


def cosine_aux_loss(r_emb, j_emb, soft_labels):
    targets = torch.where(
        soft_labels.squeeze(1) >= 0.5,
        torch.ones(r_emb.size(0),  device=r_emb.device),
        -torch.ones(r_emb.size(0), device=r_emb.device),
    )
    return F.cosine_embedding_loss(r_emb, j_emb, targets, margin=0.2)


# ── Load data ─────────────────────────────────────────────────────────────────
train_df = pd.read_csv(TRAIN_CSV)
val_df   = pd.read_csv(VAL_CSV)

assert train_df["label"].between(0.0, 1.0).all(), \
    "Labels must be floats in [0,1]. Run prepare_dataset.py first."

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f"Device : {device}")
print(f"Train  : {len(train_df)} pairs  label avg={train_df['label'].mean():.3f}")
print(f"Val    : {len(val_df)} pairs  label avg={val_df['label'].mean():.3f}\n")

# ── Build embeddings ──────────────────────────────────────────────────────────
print("Building train embeddings...")
train_r = build_embeddings(train_df["resume_text"].tolist(), "train-resume").to(device)
train_j = build_embeddings(train_df["job_text"].tolist(),    "train-job").to(device)
train_l = torch.tensor(train_df["label"].values, dtype=torch.float32).unsqueeze(1).to(device)

print("Building val embeddings...")
val_r   = build_embeddings(val_df["resume_text"].tolist(), "val-resume").to(device)
val_j   = build_embeddings(val_df["job_text"].tolist(),    "val-job").to(device)
val_l   = torch.tensor(val_df["label"].values, dtype=torch.float32).unsqueeze(1).to(device)
val_true_float = val_df["label"].values.astype(float)

# ── Model setup ───────────────────────────────────────────────────────────────
model     = MatchNet(input_dim=INPUT_DIM, dropout=DROPOUT).to(device)
mse_loss  = nn.MSELoss()
optimizer = torch.optim.AdamW(model.parameters(), lr=LR, weight_decay=1e-4)
scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=EPOCHS, eta_min=1e-6)

n_params = sum(p.numel() for p in model.parameters() if p.requires_grad)
print(f"\nMatchNet — {n_params:,} params")
print(f"Loss: MSELoss + {COSINE_WEIGHT} * CosineEmbeddingLoss")
print(f"Mixup α={MIXUP_ALPHA}  LR={LR}  Patience={PATIENCE}\n")

# ── Training loop ─────────────────────────────────────────────────────────────
best_val_loss, patience_counter = float("inf"), 0

print(f"{'Ep':>4}  {'TrLoss':>8}  {'VaLoss':>8}  {'VaMAE':>7}  {'VaCorr':>7}  {'VaF1@.5':>8}")
print("─" * 56)

for epoch in range(EPOCHS):
    model.train()
    perm, epoch_loss = torch.randperm(train_r.size(0)), 0.0

    for i in range(0, train_r.size(0), BATCH_SIZE):
        idx        = perm[i : i + BATCH_SIZE]
        b_r, b_j, b_l = mixup_batch(train_r[idx], train_j[idx], train_l[idx], MIXUP_ALPHA)

        optimizer.zero_grad()
        scores = torch.sigmoid(model(b_r, b_j))
        loss   = mse_loss(scores, b_l)
        if COSINE_WEIGHT > 0:
            loss = loss + COSINE_WEIGHT * cosine_aux_loss(b_r, b_j, b_l)
        loss.backward()
        nn.utils.clip_grad_norm_(model.parameters(), GRAD_CLIP)
        optimizer.step()
        epoch_loss += loss.item() * b_r.size(0)

    epoch_loss /= train_r.size(0)

    model.eval()
    with torch.no_grad():
        val_logits = torch.cat([
            model(val_r[i:i+BATCH_SIZE], val_j[i:i+BATCH_SIZE])
            for i in range(0, val_r.size(0), BATCH_SIZE)
        ])
        val_scores = torch.sigmoid(val_logits).cpu().numpy().flatten()

    val_loss = mse_loss(torch.tensor(val_scores).unsqueeze(1), val_l.cpu()).item()
    val_mae  = mean_absolute_error(val_true_float, val_scores)
    val_corr = np.corrcoef(val_true_float, val_scores)[0, 1]

    val_preds_bin = (val_scores >= 0.5).astype(int)
    val_true_bin  = (val_true_float >= 0.5).astype(int)
    val_f1        = f1_score(val_true_bin, val_preds_bin, zero_division=0) * 100

    print(f"{epoch+1:>4}  {epoch_loss:>8.4f}  {val_loss:>8.4f}  "
          f"{val_mae:>6.4f}  {val_corr:>6.3f}  {val_f1:>7.1f}%")
    scheduler.step()

    if val_loss < best_val_loss:
        best_val_loss, patience_counter = val_loss, 0
        torch.save(model.state_dict(), MODEL_PATH)
        print(f"       ✓ saved (val_loss={val_loss:.4f})")
    else:
        patience_counter += 1
        if patience_counter >= PATIENCE:
            print(f"\nEarly stopping at epoch {epoch+1}")
            break

# ── Find best threshold ───────────────────────────────────────────────────────
model.load_state_dict(torch.load(MODEL_PATH, map_location=device))
model.eval()
with torch.no_grad():
    final_scores = torch.sigmoid(torch.cat([
        model(val_r[i:i+BATCH_SIZE], val_j[i:i+BATCH_SIZE])
        for i in range(0, val_r.size(0), BATCH_SIZE)
    ])).cpu().numpy().flatten()

val_true_bin = (val_true_float >= 0.5).astype(int)
best_t, best_f1 = 0.5, 0.0
for t in np.arange(0.25, 0.76, 0.01):
    f = f1_score(val_true_bin, (final_scores >= t).astype(int), zero_division=0)
    if f > best_f1:
        best_f1, best_t = f, t

final_mae  = mean_absolute_error(val_true_float, final_scores)
final_corr = np.corrcoef(val_true_float, final_scores)[0, 1]
pos_scores = final_scores[val_true_float >= 0.5]
neg_scores = final_scores[val_true_float <  0.5]

print(f"\n{'='*56}")
print(f"  TRAINING COMPLETE")
print(f"{'='*56}")
print(f"  Best val MSE  : {best_val_loss:.4f}")
print(f"  Final val MAE : {final_mae:.4f}")
print(f"  Score corr    : {final_corr:.3f}  (1.0 = perfect)")
print(f"  Model saved   : {MODEL_PATH}")
print()
print(f"  Score distribution on val:")
if len(pos_scores) > 0:
    print(f"    Good match  (label≥0.5): avg={pos_scores.mean():.3f}  min={pos_scores.min():.3f}  max={pos_scores.max():.3f}")
if len(neg_scores) > 0:
    print(f"    Poor match  (label<0.5): avg={neg_scores.mean():.3f}  min={neg_scores.min():.3f}  max={neg_scores.max():.3f}")
print()
print(f">>> Recommended MATCH_THRESHOLD = {best_t:.2f}  (val F1 = {best_f1*100:.1f}%)")
print(f"    Update MATCH_THRESHOLD in main.py")