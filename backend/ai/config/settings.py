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
    ai_workers: int = 1
    allowed_origins: list[str] = ["http://localhost:3000", "http://localhost:5173"]

    # ── Gemini API ──
    gemini_api_key: str = ""
    gemini_model: str = "gemini-3.5-flash"
    gemini_embedding_model: str = "gemini-embedding-001"
    gemini_max_tokens: int = 1024
    gemini_temperature: float = 0.1  # low = factual

    # ── File Storage ──
    upload_dir: str = str(_AI_ROOT / "uploads")
    max_upload_size_mb: int = 10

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
        settings.upload_dir,
    ]:
        Path(path_str).mkdir(parents=True, exist_ok=True)
