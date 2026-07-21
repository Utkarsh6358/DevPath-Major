"""
ChromaDB Vector Store Service.
Persistent storage for resume/skill/job embeddings.
"""

import logging
from typing import Optional

try:
    import chromadb
    from chromadb.config import Settings as ChromaSettings
    CHROMA_AVAILABLE = True
except (ImportError, RuntimeError, Exception):
    CHROMA_AVAILABLE = False
    class ChromaSettings: pass

from config.settings import settings
from services.embedding_service import embedding_service

logger = logging.getLogger(__name__)


class VectorStoreService:
    """ChromaDB wrapper with persistent storage."""

    COLLECTIONS = ["resumes", "skills", "job_descriptions"]

    def __init__(self):
        self.client: Optional[chromadb.ClientAPI] = None
        self._initialized = False

    def initialize(self):
        if self._initialized or not CHROMA_AVAILABLE:
            return
        logger.info(f"Initializing ChromaDB at: {settings.chroma_persist_dir}")
        try:
            self.client = chromadb.PersistentClient(path=settings.chroma_persist_dir)
        except Exception as e:
            logger.error(f"Failed to initialize ChromaDB: {e}")
            return
        # Ensure collections exist
        for name in self.COLLECTIONS:
            self.client.get_or_create_collection(
                name=name,
                metadata={"hnsw:space": "cosine"},
            )
        self._initialized = True
        logger.info("ChromaDB initialized.")

    def add_document(self, collection_name: str, doc_id: str, text: str, metadata: dict = None):
        """Add document with auto-generated embedding."""
        if not self._initialized:
            raise RuntimeError("VectorStore not initialized.")

        embedding = embedding_service.encode(text)
        collection = self.client.get_collection(collection_name)
        collection.upsert(
            ids=[doc_id],
            documents=[text],
            embeddings=[embedding],
            metadatas=[metadata or {}],
        )
        logger.info(f"Added doc {doc_id} to {collection_name}")

    def search(self, collection_name: str, query: str, top_k: int = 5) -> list[dict]:
        """Semantic search in collection."""
        if not self._initialized:
            raise RuntimeError("VectorStore not initialized.")

        query_embedding = embedding_service.encode(query)
        collection = self.client.get_collection(collection_name)
        results = collection.query(
            query_embeddings=[query_embedding],
            n_results=min(top_k, collection.count() or 1),
            include=["documents", "metadatas", "distances"],
        )

        matches = []
        if results and results["ids"] and results["ids"][0]:
            for i, doc_id in enumerate(results["ids"][0]):
                matches.append({
                    "id": doc_id,
                    "document": results["documents"][0][i] if results["documents"] else "",
                    "metadata": results["metadatas"][0][i] if results["metadatas"] else {},
                    "distance": results["distances"][0][i] if results["distances"] else 0,
                    "similarity": 1 - (results["distances"][0][i] if results["distances"] else 0),
                })
        return matches

    def get_candidates_for_role(self, role_description: str, top_k: int = 10) -> list[dict]:
        """Find resumes matching a role description."""
        return self.search("resumes", role_description, top_k)

    def get_similar_skills(self, skill_query: str, top_k: int = 10) -> list[dict]:
        """Find similar skills."""
        return self.search("skills", skill_query, top_k)

    def get_collection_count(self, collection_name: str) -> int:
        if not self._initialized:
            return 0
        return self.client.get_collection(collection_name).count()

    def get_stats(self) -> dict:
        if not self._initialized:
            return {"initialized": False}
        return {
            "initialized": True,
            "collections": {
                name: self.get_collection_count(name) for name in self.COLLECTIONS
            },
        }


vectorstore_service = VectorStoreService()
