"""
Embedding Service — Google Gemini text-embedding-004 (new google-genai SDK).

Replaces local sentence-transformers model with API-based embeddings.
768-dim vectors via Gemini embedding model.
"""

import logging
from typing import Optional

import numpy as np
from google import genai

from config.settings import settings

logger = logging.getLogger(__name__)


class EmbeddingService:
    """Gemini-backed embedding service. No local model loading."""

    DIMENSION = 3072  # gemini-embedding-001 output dimension

    def __init__(self):
        self.client = None
        self._loaded = False

    @property
    def is_loaded(self) -> bool:
        return self._loaded

    def load(self):
        if self._loaded:
            return
        if not settings.gemini_api_key:
            raise RuntimeError("GEMINI_API_KEY not set.")
        self.client = genai.Client(api_key=settings.gemini_api_key)
        self._loaded = True
        logger.info(f"Embedding service ready (model: {settings.gemini_embedding_model})")

    def unload(self):
        self.client = None
        self._loaded = False

    def encode(self, text: str) -> list[float]:
        if not self._loaded:
            raise RuntimeError("Embedding service not loaded.")
        try:
            result = self.client.models.embed_content(
                model=settings.gemini_embedding_model,
                contents=text,
            )
            return result.embeddings[0].values
        except Exception as e:
            logger.error(f"Embedding failed: {e}")
            raise

    def batch_encode(self, texts: list[str], batch_size: int = 32) -> list[list[float]]:
        if not self._loaded:
            raise RuntimeError("Embedding service not loaded.")
        embeddings = []
        for i in range(0, len(texts), batch_size):
            batch = texts[i:i + batch_size]
            for text in batch:
                embeddings.append(self.encode(text))
        return embeddings

    def similarity(self, a: list[float], b: list[float]) -> float:
        return float(np.dot(np.array(a), np.array(b)))

    def get_stats(self) -> dict:
        return {
            "loaded": self._loaded,
            "provider": "google-gemini",
            "model": settings.gemini_embedding_model,
            "sdk": "google-genai",
            "dimension": self.DIMENSION,
        }


embedding_service = EmbeddingService()
