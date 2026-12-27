"""
Main FastAPI Application for DevPath AI Microservice.
Uses Google Gemini API instead of local GPU models.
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
    Initializes Gemini API client on startup.
    """
    logger.info("--- DevPath AI Microservice Starting ---")
    
    # 1. Create required directories
    ensure_dirs()
    
    # 2. Initialize vector store
    try:
        vectorstore_service.initialize()
    except Exception as e:
        logger.error(f"Failed to initialize VectorStore: {e}")
        
    # 3. Initialize Gemini API client
    try:
        llm_service.load()
        embedding_service.load()
    except Exception as e:
        logger.error(f"Critical error initializing Gemini: {e}")
        raise e
        
    logger.info("--- Initialization Complete (Gemini API) ---")
    yield
    
    # Shutdown
    logger.info("--- Shutting Down ---")
    llm_service.unload()
    embedding_service.unload()
    logger.info("--- Cleanup Done ---")


app = FastAPI(
    title="DevPath AI Intelligence",
    description="Gemini-powered microservice for DevPath resume and career intelligence.",
    version="2.0.0",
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
