# backend/prepare_dataset.py
# ─────────────────────────────────────────────────────────────────────────────
# Builds training data from 0xnbk/resume-ats-score-v1-en
#
# Dataset structure:
#   text           : resume + job description concatenated (separator: "SEP")
#   ats_score      : float 0–100  (GPT-4o scored)
#   original_label : "Good Fit" | "Potential Fit" | "Poor Fit"
#
# What this script does:
#   1. Splits "text" into resume_text and job_text on the "SEP" separator
#   2. Normalizes ats_score (0–100) → soft label (0.05–0.95)
#   3. Cleans both texts with clean_text() from model.py
#   4. Splits into train (80%) / val (10%) / test (10%)
#
# Output:
#   ../data/labeled_pairs.csv        ← train
#   ../data/labeled_pairs_val.csv    ← val
#   ../data/labeled_pairs_test.csv   ← test
#
# Usage:
#   python prepare_dataset.py
# ─────────────────────────────────────────────────────────────────────────────

import os
import sys
import pandas as pd
from sklearn.model_selection import train_test_split


from model import clean_text

# ── Config ────────────────────────────────────────────────────────────────────
OUTPUT_DIR = "../data"
TRAIN_CSV  = os.path.join(OUTPUT_DIR, "labeled_pairs.csv")
VAL_CSV    = os.path.join(OUTPUT_DIR, "labeled_pairs_val.csv")
TEST_CSV   = os.path.join(OUTPUT_DIR, "labeled_pairs_test.csv")
os.makedirs(OUTPUT_DIR, exist_ok=True)

# ATS score normalization: 0–100 → [0.05, 0.95]
# We don't use 0.0 or 1.0 — soft labels prevent overconfidence
SCORE_MIN   = 0.05
SCORE_RANGE = 0.90   # 0.05 + (score/100) * 0.90

# The dataset uses "SEP" as separator between resume and job description
# It appears in the text as " SEP " or at the boundary
SEP_PATTERNS = [" SEP ", "\nSEP\n", " SEP\n", "\nSEP "]


def split_text(text: str):
    """
    Split the combined text field into (resume_text, job_text).
    Returns (None, None) if separator not found.
    """
    for sep in SEP_PATTERNS:
        if sep in text:
            parts = text.split(sep, 1)
            return parts[0].strip(), parts[1].strip()
    # Fallback: try splitting on bare "SEP" as a word boundary
    if "\nSEP" in text:
        parts = text.split("\nSEP", 1)
        return parts[0].strip(), parts[1].strip()
    return None, None


def normalize_score(raw_score: float) -> float:
    """ATS score 0–100 → soft label 0.05–0.95"""
    raw_score = max(0.0, min(100.0, float(raw_score)))
    return SCORE_MIN + (raw_score / 100.0) * SCORE_RANGE


# ── Load dataset ──────────────────────────────────────────────────────────────
print("=" * 60)
print("Loading 0xnbk/resume-ats-score-v1-en")
print("=" * 60)

try:
    from datasets import load_dataset
    ds = load_dataset("0xnbk/resume-ats-score-v1-en")
except Exception as e:
    print(f"\nERROR: {e}")
    print("Make sure you have internet access for the first download.")
    print("After first download it will be cached and work offline.")
    sys.exit(1)

# ── Process all splits ────────────────────────────────────────────────────────
rows         = []
skipped_sep  = 0
skipped_empty = 0

for split_name in ds.keys():
    print(f"\nProcessing split: {split_name} ({len(ds[split_name])} rows)")
    for item in ds[split_name]:
        raw_text  = str(item.get("text", ""))
        ats_score = item.get("ats_score", None)

        if ats_score is None:
            skipped_empty += 1
            continue

        resume_raw, job_raw = split_text(raw_text)
        if resume_raw is None or job_raw is None:
            skipped_sep += 1
            continue

        resume_text = clean_text(resume_raw)
        job_text    = clean_text(job_raw)

        if not resume_text or not job_text:
            skipped_empty += 1
            continue

        soft_label = normalize_score(ats_score)
        rows.append({
            "resume_text":     resume_text,
            "job_text":        job_text,
            "label":           soft_label,
            "original_label":  str(item.get("original_label", "")),
            "raw_ats_score":   float(ats_score),
        })

print(f"\nSkipped (no SEP found) : {skipped_sep}")
print(f"Skipped (empty)        : {skipped_empty}")
print(f"Usable pairs           : {len(rows)}")

if not rows:
    print("\nERROR: No usable pairs found. Check SEP separator in dataset.")
    sys.exit(1)

# ── Stats ─────────────────────────────────────────────────────────────────────
df = pd.DataFrame(rows)

print(f"\nLabel distribution (original_label):")
for lbl, cnt in df["original_label"].value_counts().items():
    print(f"  {lbl:15s}: {cnt:5d}")

print(f"\nATS score distribution (raw 0–100):")
bins = [(0,20),(20,40),(40,60),(60,80),(80,100)]
for lo, hi in bins:
    n   = ((df["raw_ats_score"] >= lo) & (df["raw_ats_score"] < hi)).sum()
    bar = "█" * (n // 10)
    print(f"  [{lo:3d}–{hi:3d}): {n:5d}  {bar}")

print(f"\nSoft label stats:")
print(f"  avg={df['label'].mean():.3f}  min={df['label'].min():.3f}  max={df['label'].max():.3f}")

# ── Train / Val / Test split ──────────────────────────────────────────────────
# Stratify by binned label to keep distribution balanced across splits
df["_strata"] = pd.cut(
    df["label"],
    bins=[0.0, 0.40, 0.70, 1.01],
    labels=["low", "mid", "high"],
    right=False,
)

print(f"\nStrata counts:")
for s, n in df["_strata"].value_counts().items():
    print(f"  {s}: {n}")

train_df, temp_df = train_test_split(
    df, test_size=0.20, random_state=42, stratify=df["_strata"]
)

# Fallback to unstratified if any stratum has < 2 members in temp_df
strata_counts = temp_df["_strata"].value_counts()
can_stratify  = (strata_counts >= 2).all()
if not can_stratify:
    print(f"\nNOTE: val/test split unstratified (strata too small in temp_df)")

val_df, test_df = train_test_split(
    temp_df, test_size=0.50, random_state=42,
    stratify=temp_df["_strata"] if can_stratify else None,
)

# Drop helper columns before saving
drop_cols = ["_strata", "original_label", "raw_ats_score"]
for d in [train_df, val_df, test_df]:
    d.drop(columns=drop_cols, inplace=True, errors="ignore")

# ── Save ──────────────────────────────────────────────────────────────────────
train_df.to_csv(TRAIN_CSV, index=False)
val_df.to_csv(VAL_CSV,     index=False)
test_df.to_csv(TEST_CSV,   index=False)

print(f"\n{'='*60}")
print(f"  SPLITS SAVED")
print(f"{'='*60}")
print(f"  train : {len(train_df):5d} pairs  avg_label={train_df['label'].mean():.3f}")
print(f"  val   : {len(val_df):5d} pairs  avg_label={val_df['label'].mean():.3f}")
print(f"  test  : {len(test_df):5d} pairs  avg_label={test_df['label'].mean():.3f}")
print(f"\n  Output: {OUTPUT_DIR}/")
print(f"\nNext step: python train_model.py")