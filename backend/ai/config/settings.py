"""
Centralized configuration for the AI microservice.
Uses pydantic-settings for env var loading + validation.
"""

from pydantic_settings import BaseSettings
from pathlib import Path
from typing import Optional
import os


# Resolve paths relative to backend/ai/ directory
_AI_ROOT = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    """All AI service configuration. Override via .env or environment variables."""

    # ── Server ──
    ai_host: str = "0.0.0.0"
    ai_port: int = 8000
    ai_workers: int = 1  # single worker — model lives in-process
    allowed_origins: list[str] = ["http://localhost:3000", "http://localhost:5173"]

    # ── LLM ──
    llm_model_name: str = "Qwen/Qwen2.5-1.5B-Instruct"
    llm_cache_dir: str = str(_AI_ROOT / "models")
    llm_device: str = "cuda"
    llm_quantize: bool = True  # NF4 via bitsandbytes
    llm_max_new_tokens: int = 512
    llm_temperature: float = 0.1  # low = factual
    llm_top_p: float = 0.9
    llm_repetition_penalty: float = 1.15

    # ── Embeddings ──
    embedding_model_name: str = "sentence-transformers/all-MiniLM-L6-v2"
    embedding_cache_dir: str = str(_AI_ROOT / "models")
    embedding_dimension: int = 384

    # ── Vector Store ──
    chroma_persist_dir: str = str(_AI_ROOT / "vectorstore" / "chroma_db")

    # ── File Storage ──
    upload_dir: str = str(_AI_ROOT / "uploads")
    max_upload_size_mb: int = 10

    # ── LoRA / Training ──
    lora_adapters_dir: str = str(_AI_ROOT / "training" / "adapters")
    lora_r: int = 8
    lora_alpha: int = 16
    lora_dropout: float = 0.05

    # ── Node.js Backend (for callbacks) ──
    node_backend_url: str = "http://localhost:3000"

    # ── Logging ──
    log_level: str = "INFO"

    class Config:
        env_file = str(_AI_ROOT / ".env")
        env_file_encoding = "utf-8"
        extra = "ignore"


# Singleton instance — import this everywhere
settings = Settings()


def ensure_dirs():
    """Create required directories on startup."""
    for path_str in [
        settings.llm_cache_dir,
        settings.chroma_persist_dir,
        settings.upload_dir,
        settings.lora_adapters_dir,
    ]:
        Path(path_str).mkdir(parents=True, exist_ok=True)
