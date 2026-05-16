# backend/pdf_cleaner.py
# ─────────────────────────────────────────────────────────────────────────────
# Preprocessing for real PDF/DOCX resume text and job descriptions.
#
# Both functions call clean_text() from model.py — the SAME function used
# during training. This guarantees train/inference consistency.
#
# Extra step for PDFs: remove private-use unicode (Wingdings bullets \uf0b7)
# that pdfplumber emits — these don't appear in training data and add noise.
# ─────────────────────────────────────────────────────────────────────────────

import re
from .model import clean_text, MAX_WORDS

# Wingdings / Symbol font glyphs from pdfplumber — pure noise
_PUA_RE = re.compile(r"[\uE000-\uF8FF]")


def clean_pdf_text(text: str, max_words: int = MAX_WORDS) -> str:
    """
    Clean text extracted from a PDF resume.
    Removes private-use unicode then delegates to model.py's clean_text().
    """
    if not text or not text.strip():
        return ""
    text = _PUA_RE.sub(" ", text)
    return clean_text(text, max_words=max_words)


def clean_job_text(text: str, max_words: int = MAX_WORDS) -> str:
    """
    Clean a job description (pasted text or parsed from PDF/DOCX).
    Delegates directly to model.py's clean_text().
    """
    if not text or not text.strip():
        return ""
    return clean_text(text, max_words=max_words)