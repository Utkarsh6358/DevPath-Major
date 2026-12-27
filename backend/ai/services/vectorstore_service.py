"""
In-Memory Vector Store Service.
Replaces ChromaDB with simple in-memory storage.
Sufficient for single-user DevPath usage.
"""

import logging
from typing import Optional

import numpy as np

from config.settings import settings
from services.embedding_service import embedding_service

logger = logging.getLogger(__name__)


class VectorStoreService:
    """Simple in-memory vector store. No external dependencies."""

    COLLECTIONS = ["resumes", "skills", "job_descriptions"]

    def __init__(self):
        self._store: dict[str, list[dict]] = {}
        self._initialized = False

    def initialize(self):
        if self._initialized:
            return
        for name in self.COLLECTIONS:
            self._store[name] = []
        self._initialized = True
        logger.info("In-memory vector store initialized.")

    def add_document(self, collection_name: str, doc_id: str, text: str, metadata: dict = None):
        """Add document with auto-generated embedding."""
        if not self._initialized:
            raise RuntimeError("VectorStore not initialized.")

        if collection_name not in self._store:
            self._store[collection_name] = []

        # Remove existing doc with same id
        self._store[collection_name] = [
            d for d in self._store[collection_name] if d["id"] != doc_id
        ]

        try:
            embedding = embedding_service.encode(text)
        except Exception as e:
            logger.warning(f"Embedding failed, storing without vector: {e}")
            embedding = None

        self._store[collection_name].append({
            "id": doc_id,
            "text": text,
            "embedding": embedding,
            "metadata": metadata or {},
        })
        logger.info(f"Added doc {doc_id} to {collection_name}")

    def search(self, collection_name: str, query: str, top_k: int = 5) -> list[dict]:
        """Semantic search in collection using cosine similarity."""
        if not self._initialized:
            raise RuntimeError("VectorStore not initialized.")

        collection = self._store.get(collection_name, [])
        if not collection:
            return []

        try:
            query_embedding = embedding_service.encode(query)
        except Exception:
            return []

        query_vec = np.array(query_embedding)
        scored = []
        for doc in collection:
            if doc["embedding"] is None:
                continue
            doc_vec = np.array(doc["embedding"])
            similarity = float(np.dot(query_vec, doc_vec) / (
                np.linalg.norm(query_vec) * np.linalg.norm(doc_vec) + 1e-8
            ))
            scored.append({
                "id": doc["id"],
                "document": doc["text"],
                "metadata": doc["metadata"],
                "similarity": similarity,
                "distance": 1 - similarity,
            })

        scored.sort(key=lambda x: x["similarity"], reverse=True)
        return scored[:top_k]

    def get_candidates_for_role(self, role_description: str, top_k: int = 10) -> list[dict]:
        return self.search("resumes", role_description, top_k)

    def get_similar_skills(self, skill_query: str, top_k: int = 10) -> list[dict]:
        return self.search("skills", skill_query, top_k)

    def get_collection_count(self, collection_name: str) -> int:
        return len(self._store.get(collection_name, []))

    def get_stats(self) -> dict:
        if not self._initialized:
            return {"initialized": False}
        return {
            "initialized": True,
            "type": "in-memory",
            "collections": {
                name: self.get_collection_count(name) for name in self.COLLECTIONS
            },
        }


vectorstore_service = VectorStoreService()
