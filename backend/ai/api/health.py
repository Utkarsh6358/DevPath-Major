"""
Health and Status API Endpoints.
"""

from fastapi import APIRouter

from services.llm_service import llm_service
from services.embedding_service import embedding_service
from services.vectorstore_service import vectorstore_service

router = APIRouter(prefix="/api/ai", tags=["health"])


@router.get("/health")
async def health_check():
    """Overall system health and component status."""
    return {
        "status": "online",
        "provider": "google-gemini",
        "llm": llm_service.get_stats(),
        "embeddings": embedding_service.get_stats(),
        "vectorstore": vectorstore_service.get_stats(),
    }
