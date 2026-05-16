# backend/model.py
# ─────────────────────────────────────────────────────────────────────────────
# Embedding model  : all-mpnet-base-v2  (768-dim)
# Matching network : MatchNet
#
# Trained on 0xnbk/resume-ats-score-v1-en
#   - ATS scores 0–100 → normalized to 0.0–1.0 soft labels
#   - Clean real resume + job description pairs
# ─────────────────────────────────────────────────────────────────────────────

import os
os.environ["TRANSFORMERS_OFFLINE"] = "1"

import re
import torch
import torch.nn as nn
import torch.nn.functional as F
from sentence_transformers import SentenceTransformer

# ── Embedding model ───────────────────────────────────────────────────────────
MODEL_NAME      = "all-mpnet-base-v2"
embedding_model = SentenceTransformer(MODEL_NAME)
INPUT_DIM       = embedding_model.get_sentence_embedding_dimension()  # 768

# ── Text cleaning ─────────────────────────────────────────────────────────────
_URL_RE   = re.compile(r"https?://\S+|www\.\S+", re.IGNORECASE)
_EMAIL_RE = re.compile(r"[\w.\-+]+@[\w.\-]+\.\w+", re.IGNORECASE)
_PHONE_RE = re.compile(r"[\+\(]?\d[\d\s\.\-\(\)]{5,}\d")
_SPACE_RE = re.compile(r"\s+")

MAX_WORDS = 400

def clean_text(text: str, max_words: int = MAX_WORDS) -> str:
    """
    Shared cleaning used by BOTH training (prepare_dataset.py) and inference.
    Keeps text readable — no aggressive stripping that would cause
    train/inference distribution mismatch.
    """
    text = (str(text)
            .replace("\xa0",   " ")
            .replace("\u2009", " ")
            .replace("\u200b", "")
            .replace("\u200c", "")
            .replace("\u200d", "")
            .replace("\u2013", "-")
            .replace("\u2014", "-"))
    text = text.lower()
    text = _URL_RE.sub(" ", text)
    text = _EMAIL_RE.sub(" ", text)
    text = _PHONE_RE.sub(" ", text)
    text = _SPACE_RE.sub(" ", text).strip()
    words = text.split()
    if len(words) > max_words:
        text = " ".join(words[:max_words])
    return text


# ── Chunked + normalised embedding ───────────────────────────────────────────
def get_normalized_embedding(text: str, chunk_size: int = 200) -> torch.Tensor:
    """
    Cleans text, splits into overlapping 50%-overlap chunks, encodes each,
    weighted mean-pools (earlier chunks weighted higher), L2-normalises.
    Returns 1-D tensor of shape (INPUT_DIM,).
    """
    text  = clean_text(text)
    words = text.split()
    if not words:
        return torch.zeros(INPUT_DIM)

    step   = max(chunk_size // 2, 1)
    chunks = [
        " ".join(words[i : i + chunk_size])
        for i in range(0, len(words), step)
    ]

    emb = embedding_model.encode(
        chunks,
        batch_size=32,
        convert_to_tensor=True,
        show_progress_bar=False,
    )

    weights = torch.linspace(1.0, 0.5, steps=len(chunks), device=emb.device).unsqueeze(1)
    emb     = (emb * weights).sum(dim=0) / weights.sum()
    return F.normalize(emb, p=2, dim=0)


# ── Cross-Attention ───────────────────────────────────────────────────────────
class CrossAttention(nn.Module):
    def __init__(self, dim: int, heads: int = 4, proj_dim: int = 256):
        super().__init__()
        assert proj_dim % heads == 0
        self.heads    = heads
        self.proj_dim = proj_dim
        self.head_dim = proj_dim // heads

        self.q_proj = nn.Linear(dim, proj_dim, bias=False)
        self.k_proj = nn.Linear(dim, proj_dim, bias=False)
        self.v_proj = nn.Linear(dim, proj_dim, bias=False)
        self.out    = nn.Linear(proj_dim, proj_dim)
        self.norm   = nn.LayerNorm(proj_dim)
        self.scale  = self.head_dim ** -0.5

    def forward(self, query: torch.Tensor, context: torch.Tensor) -> torch.Tensor:
        B = query.size(0)
        q = self.q_proj(query).view(B, self.heads, 1, self.head_dim)
        k = self.k_proj(context).view(B, self.heads, 1, self.head_dim)
        v = self.v_proj(context).view(B, self.heads, 1, self.head_dim)
        attn = (q * k).sum(dim=-1, keepdim=True) * self.scale
        attn = torch.softmax(attn, dim=2)
        out  = (attn * v).squeeze(2).reshape(B, self.proj_dim)
        return self.norm(F.gelu(self.out(out)))


# ── MatchNet ──────────────────────────────────────────────────────────────────
class MatchNet(nn.Module):
    """
    Input : resume_emb (B, INPUT_DIM), job_emb (B, INPUT_DIM) — L2-normalised
    Output: raw logit (B, 1) → apply sigmoid for score in [0, 1]
    """

    def __init__(self, input_dim: int = INPUT_DIM, dropout: float = 0.2, proj_dim: int = 256):
        super().__init__()
        self.proj_dim = proj_dim

        self.r_attends_to_j = CrossAttention(input_dim, heads=4, proj_dim=proj_dim)
        self.j_attends_to_r = CrossAttention(input_dim, heads=4, proj_dim=proj_dim)

        self.direct_proj = nn.Sequential(
            nn.Linear(input_dim, proj_dim),
            nn.LayerNorm(proj_dim),
            nn.GELU(),
            nn.Dropout(dropout),
        )

        self.gate_r = nn.Sequential(nn.Linear(proj_dim * 2, proj_dim), nn.Sigmoid())
        self.gate_j = nn.Sequential(nn.Linear(proj_dim * 2, proj_dim), nn.Sigmoid())

        feat_dim = proj_dim * 4 + 1  # 1025

        self.fc1  = nn.Sequential(nn.Linear(feat_dim, 512), nn.LayerNorm(512), nn.GELU(), nn.Dropout(dropout))
        self.fc2  = nn.Sequential(nn.Linear(512, 256),      nn.LayerNorm(256), nn.GELU(), nn.Dropout(dropout))
        self.skip = nn.Linear(512, 256, bias=False)
        self.fc3  = nn.Sequential(nn.Linear(256, 64), nn.GELU(), nn.Dropout(dropout * 0.5), nn.Linear(64, 1))

    def forward(self, resume_emb: torch.Tensor, job_emb: torch.Tensor) -> torch.Tensor:
        r_ctx  = self.r_attends_to_j(resume_emb, job_emb)
        j_ctx  = self.j_attends_to_r(job_emb, resume_emb)
        r_dir  = self.direct_proj(resume_emb)
        j_dir  = self.direct_proj(job_emb)

        g_r    = self.gate_r(torch.cat([r_dir, r_ctx], dim=1))
        g_j    = self.gate_j(torch.cat([j_dir, j_ctx], dim=1))
        r_feat = g_r * r_ctx + (1 - g_r) * r_dir
        j_feat = g_j * j_ctx + (1 - g_j) * j_dir

        cos  = F.cosine_similarity(resume_emb, job_emb, dim=1).unsqueeze(1)
        diff = torch.abs(r_feat - j_feat)
        mult = r_feat * j_feat

        x  = torch.cat([r_feat, j_feat, diff, mult, cos], dim=1)
        h1 = self.fc1(x)
        h2 = self.fc2(h1) + self.skip(h1)
        return self.fc3(h2)


# ── Inference ─────────────────────────────────────────────────────────────────
# Weight for blending MatchNet score with raw cosine similarity.
# MatchNet learned general patterns from training data. For resumes/jobs
# that differ stylistically from training data, cosine similarity is a
# more reliable signal. Blending both gives the best of both worlds.
COSINE_BLEND = 0.60   # tuned via tune_blend.py — best balance across 4 job types

# Empirical cosine range for all-mpnet-base-v2 on resume/job pairs.
# Unrelated fields score ~0.10, strong matches score ~0.75.
# We map this range to [0, 1] so cosine contributes meaningfully.
COSINE_LOW  = 0.10   # cosine at or below this → 0.0
COSINE_HIGH = 0.75   # cosine at or above this → 1.0

def predict(model: nn.Module, resume_text: str, job_text: str, device="cpu") -> float:
    """
    Returns float in [0, 1].
    Blends MatchNet score with normalized cosine similarity.
    """
    model.eval()
    resume_emb = get_normalized_embedding(resume_text).unsqueeze(0).to(device)
    job_emb    = get_normalized_embedding(job_text).unsqueeze(0).to(device)
    with torch.no_grad():
        matchnet_score = torch.sigmoid(model(resume_emb, job_emb)).item()
        cosine_raw     = F.cosine_similarity(resume_emb, job_emb).item()
        # Normalize using empirical range — unrelated fields score near 0
        cosine_score   = (cosine_raw - COSINE_LOW) / (COSINE_HIGH - COSINE_LOW)
        cosine_score   = max(0.0, min(1.0, cosine_score))
    return (1 - COSINE_BLEND) * matchnet_score + COSINE_BLEND * cosine_score