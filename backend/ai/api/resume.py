"""
Resume Intelligence API Endpoints.
"""

from fastapi import APIRouter, File, UploadFile, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional

from services.resume_service import analyze_resume, extract_text_from_bytes, ResumeAnalysis
from services.vectorstore_service import vectorstore_service

router = APIRouter(prefix="/api/ai/resume", tags=["resume"])


class AnalyzeTextRequest(BaseModel):
    text: str
    target_role: Optional[str] = None
    user_id: Optional[str] = None


@router.post("/upload", response_model=ResumeAnalysis)
async def upload_resume(file: UploadFile = File(...), target_role: Optional[str] = None, user_id: Optional[str] = None):
    """
    Upload a PDF resume, extract text, and analyze it.
    Optionally stores embedding in ChromaDB if user_id is provided.
    """
    if not (file.filename.endswith(".pdf") or file.filename.endswith(".txt")):
        raise HTTPException(status_code=400, detail="Only PDF and TXT files are supported.")

    try:
        contents = await file.read()
        if file.filename.endswith(".pdf"):
            text = extract_text_from_bytes(contents)
        else:
            text = contents.decode("utf-8", errors="ignore")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"File extraction failed: {str(e)}")

    try:
        analysis = analyze_resume(text, target_role)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI analysis failed: {str(e)}")

    # Store in ChromaDB if user_id provided
    if user_id:
        try:
            metadata = {
                "experience_level": analysis.experience_level,
                "score": analysis.resume_score,
                "skills": ", ".join(analysis.technical_skills[:10])
            }
            vectorstore_service.add_document("resumes", user_id, text, metadata)
        except Exception as e:
            # Don't fail the whole request if vector store fails
            print(f"Warning: Failed to add to vector store: {e}")

    return analysis


@router.post("/analyze", response_model=ResumeAnalysis)
async def analyze_raw_text(request: AnalyzeTextRequest):
    """
    Analyze raw resume text directly (bypassing PDF extraction).
    """
    try:
        analysis = analyze_resume(request.text, request.target_role)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI analysis failed: {str(e)}")

    if request.user_id:
        try:
            metadata = {
                "experience_level": analysis.experience_level,
                "score": analysis.resume_score,
                "skills": ", ".join(analysis.technical_skills[:10])
            }
            vectorstore_service.add_document("resumes", request.user_id, request.text, metadata)
        except Exception as e:
            print(f"Warning: Failed to add to vector store: {e}")

    return analysis
