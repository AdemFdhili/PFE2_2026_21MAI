# backend/tune_blend.py
# ─────────────────────────────────────────────────────────────────────────────
# Tests different COSINE_BLEND values to find the best one.
# Uses multiple resume profiles × job combinations so you can see how
# each blend value performs across different scenarios.
#
# Usage:
#   python tune_blend.py
#   python tune_blend.py --pdf ../uploads/your_resume.pdf
# ─────────────────────────────────────────────────────────────────────────────

import sys
import argparse
import torch
import torch.nn.functional as F

from model       import MatchNet, get_normalized_embedding, INPUT_DIM, clean_text
from pdf_cleaner import clean_pdf_text, clean_job_text

# ── Load model ────────────────────────────────────────────────────────────────
MODEL_PATH = "models/matchnet.pt"
device     = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model      = MatchNet(input_dim=INPUT_DIM)
model.load_state_dict(torch.load(MODEL_PATH, map_location=device))
model.to(device)
model.eval()
print(f"Model loaded  |  device: {device}\n")

COSINE_LOW  = 0.10
COSINE_HIGH = 0.75

def raw_scores(resume_text: str, job_text: str):
    """Returns (matchnet_score, cosine_raw) without any blending."""
    r_emb = get_normalized_embedding(resume_text).unsqueeze(0).to(device)
    j_emb = get_normalized_embedding(job_text).unsqueeze(0).to(device)
    with torch.no_grad():
        matchnet = torch.sigmoid(model(r_emb, j_emb)).item()
        cosine   = F.cosine_similarity(r_emb, j_emb).item()
    cosine_norm = max(0.0, min(1.0, (cosine - COSINE_LOW) / (COSINE_HIGH - COSINE_LOW)))
    return matchnet, cosine, cosine_norm

def blend(matchnet, cosine_norm, alpha):
    return (1 - alpha) * matchnet + alpha * cosine_norm

# ── Resume profiles ───────────────────────────────────────────────────────────
# Each profile: (label, resume_text)
RESUMES = [
    (
        "JS/React Engineer",
        """software engineer javascript reactjs nodejs expressjs react native
        docker circleci heroku mongodb sql spring java html css
        computer science web applications rest apis mobile development"""
    ),
    (
        "Data Scientist",
        """senior data scientist python machine learning pytorch tensorflow
        scikit-learn pandas numpy sql nlp computer vision statistics
        phd mathematics deep learning recommendation systems"""
    ),
    (
        "Registered Nurse",
        """registered nurse icu intensive care patient care medication
        administration vital signs rn license bls acls critical care
        healthcare hospital clinical experience"""
    ),
    (
        "Java Backend Engineer",
        """java backend engineer spring boot microservices rest api sql
        postgresql docker kubernetes maven junit agile software development
        computer science five years experience"""
    ),
]

# ── Job descriptions ──────────────────────────────────────────────────────────
# Each job: (label, expected_best_resume, job_text)
JOBS = [
    (
        "Full Stack JS Job",
        "JS/React Engineer",
        """software engineer full stack react nodejs javascript expressjs
        docker circleci heroku rest apis sql mongodb web applications
        computer science degree three years experience"""
    ),
    (
        "ML Engineer Job",
        "Data Scientist",
        """machine learning engineer python pytorch tensorflow deep learning
        nlp model training deployment aws kubernetes sql data pipelines
        computer science masters degree"""
    ),
    (
        "ICU Nurse Job",
        "Registered Nurse",
        """registered nurse intensive care unit icu patient care medication
        administration vital signs monitoring rn license bls acls
        two years icu experience"""
    ),
    (
        "Java Backend Job",
        "Java Backend Engineer",
        """java backend developer spring boot rest api microservices
        postgresql docker kubernetes maven agile team five years java"""
    ),
]

# ── Parse optional PDF ────────────────────────────────────────────────────────
parser = argparse.ArgumentParser()
parser.add_argument("--pdf", default=None, help="Path to a real PDF resume to include")
args = parser.parse_args()

if args.pdf:
    import pdfplumber
    texts = []
    with pdfplumber.open(args.pdf) as pdf:
        for page in pdf.pages:
            t = page.extract_text()
            if t:
                texts.append(t)
    pdf_text = clean_pdf_text("\n".join(texts))
    pdf_name = args.pdf.split("/")[-1].replace(".pdf", "")
    RESUMES.insert(0, (f"PDF: {pdf_name}", pdf_text))
    print(f"PDF resume loaded: {pdf_name} ({len(pdf_text.split())} words)\n")

# ── Compute all raw scores ────────────────────────────────────────────────────
print("Computing scores...")
results = {}  # (resume_label, job_label) → (matchnet, cosine_raw, cosine_norm)

for r_label, r_text in RESUMES:
    for j_label, expected, j_text in JOBS:
        r_clean = clean_text(r_text)
        j_clean = clean_job_text(j_text)
        mn, cos_raw, cos_norm = raw_scores(r_clean, j_clean)
        results[(r_label, j_label)] = (mn, cos_raw, cos_norm, expected)

# ── Try different blend values ────────────────────────────────────────────────
BLEND_VALUES = [0.0, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1.0]

print("\n" + "=" * 70)
print("BLEND TUNING RESULTS")
print("Each cell = final score%. GREEN = correct top match, RED = wrong.")
print("=" * 70)

for j_label, expected_best, _ in JOBS:
    print(f"\n── Job: {j_label}  (best resume should be: {expected_best}) ──")
    print(f"  {'Resume':<25}", end="")
    for alpha in BLEND_VALUES:
        label = f"α={alpha:.1f}"
        print(f"  {label:>7}", end="")
    print()
    print("  " + "-" * (25 + 9 * len(BLEND_VALUES)))

    # Collect scores per blend to find winner
    blend_scores = {alpha: {} for alpha in BLEND_VALUES}
    for r_label, _ in RESUMES:
        mn, _, cos_norm, exp = results[(r_label, j_label)]
        for alpha in BLEND_VALUES:
            blend_scores[alpha][r_label] = blend(mn, cos_norm, alpha)

    for r_label, _ in RESUMES:
        print(f"  {r_label:<25}", end="")
        for alpha in BLEND_VALUES:
            score = blend_scores[alpha][r_label]
            # Check if this resume is the top scorer for this blend value
            is_top = (r_label == max(blend_scores[alpha], key=blend_scores[alpha].get))
            is_correct = (r_label == expected_best)
            marker = "✓" if (is_top and is_correct) else ("✗" if is_top else " ")
            print(f"  {score*100:5.1f}{marker} ", end="")
        print()

# ── Summary: which blend value wins most scenarios ───────────────────────────
print("\n" + "=" * 70)
print("SUMMARY — correct top matches per blend value")
print("=" * 70)
print(f"  {'Blend α':<10}", end="")
for alpha in BLEND_VALUES:
    print(f"  α={alpha:.1f}", end="")
print()

correct_counts = {alpha: 0 for alpha in BLEND_VALUES}
total = 0

for j_label, expected_best, _ in JOBS:
    for alpha in BLEND_VALUES:
        scores = {}
        for r_label, _ in RESUMES:
            mn, _, cos_norm, _ = results[(r_label, j_label)]
            scores[r_label] = blend(mn, cos_norm, alpha)
        top = max(scores, key=scores.get)
        if top == expected_best:
            correct_counts[alpha] += 1
    total += 1

print(f"  {'Correct':<10}", end="")
for alpha in BLEND_VALUES:
    mark = "✓" if correct_counts[alpha] == total else f"{correct_counts[alpha]}/{total}"
    print(f"  {mark:>5}", end="")
print()

# ── Recommendation ────────────────────────────────────────────────────────────
best_alpha = max(correct_counts, key=correct_counts.get)
print(f"\n  Best blend value: α = {best_alpha:.1f}  ({correct_counts[best_alpha]}/{total} correct)")
print(f"\n  To apply: set COSINE_BLEND = {best_alpha:.1f} in model.py")
print("=" * 70)