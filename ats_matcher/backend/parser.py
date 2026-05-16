# backend/parser.py
# Extracts plain text from PDF and DOCX resume files.

import pdfplumber
import docx2txt


def parse_pdf(file_path: str) -> str:
    texts = []
    with pdfplumber.open(file_path) as pdf:
        for page in pdf.pages:
            text = page.extract_text()
            if text:
                texts.append(text)
    return "\n".join(texts)


def parse_docx(file_path: str) -> str:
    return docx2txt.process(file_path)


def parse_resume(file_path: str) -> str:
    if file_path.endswith(".pdf"):
        return parse_pdf(file_path)
    elif file_path.endswith(".docx"):
        return parse_docx(file_path)
    else:
        raise ValueError(f"Unsupported file type: {file_path}")