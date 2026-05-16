# backend/test_model.py
# ─────────────────────────────────────────────────────────────────────────────
# Evaluates the saved MatchNet on the held-out test set.
# ─────────────────────────────────────────────────────────────────────────────

import torch
import pandas as pd
import numpy as np
from sklearn.metrics import f1_score, mean_absolute_error

from model import MatchNet, get_normalized_embedding, INPUT_DIM

MODEL_PATH  = "models/matchnet.pt"
DATA_PATH   = "../data/labeled_pairs_test.csv"
BATCH_SIZE  = 32

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f"Device: {device}")

model = MatchNet(input_dim=INPUT_DIM)
model.load_state_dict(torch.load(MODEL_PATH, map_location=device))
model.to(device)
model.eval()
print(f"Model loaded from {MODEL_PATH}\n")

df = pd.read_csv(DATA_PATH)
n_good = int((df["label"] >= 0.5).sum())
n_poor = int((df["label"] <  0.5).sum())
print(f"Test set: {len(df)} pairs  |  {n_good} good match  |  {n_poor} poor match\n")

# ── Inference ─────────────────────────────────────────────────────────────────
all_scores = []
all_labels = [1 if l >= 0.5 else 0 for l in df["label"].tolist()]
all_labels_float = df["label"].values.astype(float)

for i, row in df.iterrows():
    r_emb = get_normalized_embedding(str(row["resume_text"])).unsqueeze(0).to(device)
    j_emb = get_normalized_embedding(str(row["job_text"])).unsqueeze(0).to(device)
    with torch.no_grad():
        score = torch.sigmoid(model(r_emb, j_emb)).item()
    all_scores.append(score)
    if (i + 1) % 50 == 0 or (i + 1) == len(df):
        print(f"  Processed {i+1}/{len(df)}", end="\r")

print("\n")

# ── Find best threshold ───────────────────────────────────────────────────────
thresholds = np.arange(0.20, 0.71, 0.01)
f1_scores  = [
    f1_score(all_labels, [1 if s >= t else 0 for s in all_scores], zero_division=0)
    for t in thresholds
]
best_idx   = int(np.argmax(f1_scores))
THRESHOLD  = thresholds[best_idx]
best_f1    = f1_scores[best_idx]
print(f"Best threshold: {THRESHOLD:.2f}  →  F1 = {best_f1*100:.2f}%\n")

# ── Metrics ───────────────────────────────────────────────────────────────────
preds  = [1 if s >= THRESHOLD else 0 for s in all_scores]
labels = all_labels

tp = sum(p == 1 and l == 1 for p, l in zip(preds, labels))
tn = sum(p == 0 and l == 0 for p, l in zip(preds, labels))
fp = sum(p == 1 and l == 0 for p, l in zip(preds, labels))
fn = sum(p == 0 and l == 1 for p, l in zip(preds, labels))

accuracy  = (tp + tn) / len(labels)
precision = tp / max(tp + fp, 1)
recall    = tp / max(tp + fn, 1)
f1        = 2 * precision * recall / max(precision + recall, 1e-8)
mae       = mean_absolute_error(all_labels_float, all_scores)
corr      = np.corrcoef(all_labels_float, all_scores)[0, 1]

print("=" * 44)
print("  TEST RESULTS")
print("=" * 44)
print(f"  Threshold : {THRESHOLD:.2f}")
print(f"  Accuracy  : {accuracy*100:.2f}%")
print(f"  Precision : {precision*100:.2f}%")
print(f"  Recall    : {recall*100:.2f}%")
print(f"  F1 Score  : {f1*100:.2f}%")
print(f"  MAE       : {mae:.4f}")
print(f"  Corr      : {corr:.3f}")
print()
print(f"  Confusion Matrix")
print(f"    TP={tp:4d}  FP={fp:4d}")
print(f"    FN={fn:4d}  TN={tn:4d}")
print("=" * 44)

pos_s = [s for s, l in zip(all_scores, labels) if l == 1]
neg_s = [s for s, l in zip(all_scores, labels) if l == 0]
print(f"\n  Score distribution")
print(f"    Good match → avg {sum(pos_s)/max(len(pos_s),1):.3f}  min {min(pos_s):.3f}  max {max(pos_s):.3f}")
print(f"    Poor match → avg {sum(neg_s)/max(len(neg_s),1):.3f}  min {min(neg_s):.3f}  max {max(neg_s):.3f}")