# backend/main.py
# ─────────────────────────────────────────────────────────────────────────────
# FastAPI server
# POST /match   — upload resume file + job description → score + decision
# POST /retrain — fine-tune the loaded model on labelled pairs
# ─────────────────────────────────────────────────────────────────────────────

import os
import torch
import torch.nn as nn
import torch.nn.functional as F
from fastapi import FastAPI, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Literal

from .parser      import parse_resume
from .model       import MatchNet, get_normalized_embedding, predict, INPUT_DIM
from .pdf_cleaner import clean_pdf_text, clean_job_text
from .utils       import save_file

app = FastAPI(title="ATS Resume Matcher")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Config ────────────────────────────────────────────────────────────────────
MODEL_PATH      = "models/matchnet.pt"
MATCH_THRESHOLD = 0.54   # calibrated with COSINE_BLEND=0.6 on validation set
device          = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f"Device: {device}")

# ── Load model ────────────────────────────────────────────────────────────────
model = MatchNet(input_dim=INPUT_DIM)
if os.path.exists(MODEL_PATH):
    try:
        model.load_state_dict(torch.load(MODEL_PATH, map_location=device))
        print(f"Model loaded from {MODEL_PATH}")
    except Exception as e:
        print(f"WARNING: could not load model weights — using untrained model.\n  {e}")
else:
    print(f"WARNING: {MODEL_PATH} not found — using untrained model.")
model.to(device)
model.eval()


# ── /match ────────────────────────────────────────────────────────────────────
@app.post("/match")
async def match_resume(file: UploadFile, job: str = Form(...)):
    """
    Upload a PDF or DOCX resume + paste a job description.
    Returns match score (0–100) and a decision label.

    Score ranges (based on ATS training data):
      80–100 : Strong match
      60–79  : Good match
      40–59  : Partial match
      0–39   : Poor match
    """
    file_path    = save_file(file)
    resume_text  = parse_resume(file_path)
    resume_clean = clean_pdf_text(resume_text)
    job_clean    = clean_job_text(job)

    score    = predict(model, resume_clean, job_clean, device=device)
    decision = "Good Fit" if score >= MATCH_THRESHOLD else "No Fit"

    return {
        "score":    round(score * 100, 2),
        "decision": decision,
    }


# ── /retrain ──────────────────────────────────────────────────────────────────
class TrainData(BaseModel):
    resume:    str
    job:       str
    ats_score: float   # 0–100, same scale as training data


@app.post("/retrain")
async def retrain(
    data:       list[TrainData],
    batch_size: int = 16,
    epochs:     int = 5,
):
    """
    Fine-tune the loaded model on user-provided labelled pairs.
    Accepts ats_score 0–100 (same scale as the training dataset).
    """
    if not data:
        return {"error": "No training data provided."}

    # Normalize 0–100 → [0.05, 0.95] same as prepare_dataset.py
    def normalize(s):
        return 0.05 + (max(0.0, min(100.0, float(s))) / 100.0) * 0.90

    labels = torch.tensor(
        [normalize(d.ats_score) for d in data], dtype=torch.float32
    ).unsqueeze(1).to(device)

    resume_embeddings = torch.stack([
        get_normalized_embedding(clean_pdf_text(d.resume)) for d in data
    ]).to(device)
    job_embeddings = torch.stack([
        get_normalized_embedding(clean_job_text(d.job)) for d in data
    ]).to(device)

    model.train()
    criterion = nn.MSELoss()
    optimizer = torch.optim.AdamW(model.parameters(), lr=1e-4, weight_decay=1e-4)

    for epoch in range(epochs):
        perm       = torch.randperm(len(labels))
        epoch_loss = 0.0
        for i in range(0, len(labels), batch_size):
            idx = perm[i : i + batch_size]
            optimizer.zero_grad()
            scores = torch.sigmoid(model(resume_embeddings[idx], job_embeddings[idx]))
            targets = torch.where(
                labels[idx].squeeze(1) >= 0.5,
                torch.ones(len(idx),  device=device),
                -torch.ones(len(idx), device=device),
            )
            loss = criterion(scores, labels[idx]) + \
                   0.15 * F.cosine_embedding_loss(
                       resume_embeddings[idx], job_embeddings[idx], targets, margin=0.2
                   )
            loss.backward()
            optimizer.step()
            epoch_loss += loss.item() * len(idx)
        print(f"  Retrain epoch {epoch+1}/{epochs}  loss={epoch_loss/len(labels):.4f}")

    torch.save(model.state_dict(), MODEL_PATH)
    model.eval()
    return {"status": "retrained successfully", "pairs": len(data)}