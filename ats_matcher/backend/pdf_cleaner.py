
import re
from .model import clean_text, MAX_WORDS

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