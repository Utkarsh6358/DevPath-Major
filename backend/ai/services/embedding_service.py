"""
Embedding Service — sentence-transformers with persistent model loading.
Uses all-MiniLM-L6-v2 (22MB, 384-dim vectors).
"""

import logging
from typing import Optional

import numpy as np
from sentence_transformers import SentenceTransformer

from config.settings import settings

logger = logging.getLogger(__name__)


class EmbeddingService:
    """Persistent embedding model. Load once, encode many."""

    def __init__(self):
        self.model: Optional[SentenceTransformer] = None
        self._loaded = False

    @property
    def is_loaded(self) -> bool:
        return self._loaded

    def load(self):
        if self._loaded:
            return
        logger.info(f"Loading embedding model: {settings.embedding_model_name}")
        self.model = SentenceTransformer(
            settings.embedding_model_name,
            cache_folder=settings.embedding_cache_dir,
            device=settings.llm_device,
        )
        self._loaded = True
        logger.info(f"Embedding model loaded. Dim: {settings.embedding_dimension}")

    def unload(self):
        if self.model:
            del self.model
            self.model = None
            self._loaded = False

    def encode(self, text: str) -> list[float]:
        if not self._loaded:
            raise RuntimeError("Embedding model not loaded.")
        emb = self.model.encode(text, convert_to_numpy=True, normalize_embeddings=True)
        return emb.tolist()

    def batch_encode(self, texts: list[str], batch_size: int = 32) -> list[list[float]]:
        if not self._loaded:
            raise RuntimeError("Embedding model not loaded.")
        embs = self.model.encode(texts, batch_size=batch_size, convert_to_numpy=True, normalize_embeddings=True)
        return embs.tolist()

    def similarity(self, a: list[float], b: list[float]) -> float:
        return float(np.dot(np.array(a), np.array(b)))

    def get_stats(self) -> dict:
        return {"loaded": self._loaded, "model": settings.embedding_model_name, "dimension": settings.embedding_dimension}


embedding_service = EmbeddingService()
