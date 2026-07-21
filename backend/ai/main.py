"""
Main FastAPI Application for DevPath AI Microservice.
"""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config.settings import settings, ensure_dirs
from services.llm_service import llm_service
from services.embedding_service import embedding_service
from services.vectorstore_service import vectorstore_service

from api import resume, matching, health

# Configure logging
logging.basicConfig(
    level=settings.log_level,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Lifecycle manager.
    Loads models into GPU on startup, frees them on shutdown.
    """
    logger.info("--- DevPath AI Microservice Starting ---")
    
    # 1. Create required directories
    ensure_dirs()
    
    # 2. Initialize persistent storage
    try:
        vectorstore_service.initialize()
    except Exception as e:
        logger.error(f"Failed to initialize VectorStore: {e}")
        # Non-fatal, we can run without it for now
        
    # 3. Load ML models into VRAM
    try:
        embedding_service.load()
        llm_service.load()
    except Exception as e:
        logger.error(f"Critical error loading ML models: {e}")
        raise e
        
    logger.info("--- Initialization Complete ---")
    yield
    
    # Shutdown sequence
    logger.info("--- Shutting Down ---")
    llm_service.unload()
    embedding_service.unload()
    logger.info("--- GPU Memory Freed ---")


app = FastAPI(
    title="DevPath AI Intelligence",
    description="Local GPU-accelerated microservice for DevPath resume and career intelligence.",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount routers
app.include_router(health.router)
app.include_router(resume.router)
app.include_router(matching.router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host=settings.ai_host, port=settings.ai_port, workers=settings.ai_workers)
