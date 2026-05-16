# backend/debug_pdf.py
# ─────────────────────────────────────────────────────────────────────────────
# Shows exactly what the model sees for a real PDF resume, and scores it
# against a few test job descriptions.
#
# Usage:
#   python debug_pdf.py path/to/resume.pdf
# ─────────────────────────────────────────────────────────────────────────────

import sys
import torch
import torch.nn.functional as F

from model       import MatchNet, predict, get_normalized_embedding, INPUT_DIM
from pdf_cleaner import clean_pdf_text, clean_job_text

MODEL_PATH = "models/matchnet.pt"
device     = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model      = MatchNet(input_dim=INPUT_DIM)
model.load_state_dict(torch.load(MODEL_PATH, map_location=device))
model.to(device)
model.eval()
print(f"Model loaded  |  device: {device}\n")

if len(sys.argv) < 2:
    print("Usage: python debug_pdf.py path/to/resume.pdf")
    sys.exit(1)

import pdfplumber
texts = []
with pdfplumber.open(sys.argv[1]) as pdf:
    for page in pdf.pages:
        t = page.extract_text()
        if t:
            texts.append(t)
raw_text     = "\n".join(texts)
cleaned_text = clean_pdf_text(raw_text)

print("=" * 60)
print(f"Raw text (first 300 chars):\n{repr(raw_text[:300])}\n")
print(f"Cleaned text (first 300 chars):\n{repr(cleaned_text[:300])}\n")
print(f"Word count : {len(cleaned_text.split())}")
print("=" * 60)

emb = get_normalized_embedding(cleaned_text)
print(f"\nEmbedding norm : {emb.norm().item():.4f}  (should be ~1.0)")

JOBS = [
    ("SHOULD BE HIGH — Full Stack JS",
     "Software Engineer Full Stack React Node.js ReactJS NodeJS ExpressJS "
     "Docker CircleCI Heroku REST APIs SQL MongoDB Computer Science"),
    ("SHOULD BE LOW — Data Scientist",
     "Senior Data Scientist Machine Learning Python PyTorch TensorFlow "
     "scikit-learn pandas NLP computer vision PhD Statistics"),
    ("SHOULD BE LOW — Registered Nurse",
     "Registered Nurse ICU patient care medication administration "
     "RN license BLS ACLS 2 years ICU experience"),
]

print("\n" + "=" * 60)
print("SCORE RESULTS")
print("=" * 60)

for label, job_raw in JOBS:
    job_clean = clean_job_text(job_raw)
    r_emb     = get_normalized_embedding(cleaned_text)
    j_emb     = get_normalized_embedding(job_clean)
    cosine    = F.cosine_similarity(r_emb.unsqueeze(0), j_emb.unsqueeze(0)).item()
    score     = predict(model, cleaned_text, job_clean, device=device)
    bar       = "█" * int(score * 30)
    print(f"\n  {label}")
    print(f"    Score  : {score*100:5.1f}%  [{bar:<30}]")
    print(f"    Cosine : {cosine:.4f}")

print("\n" + "=" * 60)
print("  cosine HIGH + score HIGH = correct match")
print("  cosine HIGH + score LOW  = model not generalizing (retrain needed)")
print("=" * 60)