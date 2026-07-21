"""
Matching and Analysis API Endpoints.
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional

from services.job_matching_service import match_jobs, find_semantic_candidates
from services.company_analysis_service import analyze_dream_company

router = APIRouter(prefix="/api/ai/match", tags=["matching"])


class JobMatchRequest(BaseModel):
    candidate_skills: list[str]
    experience_level: str
    projects: list[str] = []
    dsa_score: int = 0
    accuracy: float = 0.0
    job_roles: list[dict]


class CompanyAnalysisRequest(BaseModel):
    company_name: str
    candidate_skills: list[str]
    experience_level: str
    projects: list[str] = []
    dsa_score: int = 0
    solved_count: int = 0
    weekly_hours: int = 6
    track: str = "frontend"


class CandidateSearchRequest(BaseModel):
    role_description: str
    required_skills: list[str] = []
    top_k: int = 5


@router.post("/jobs")
async def get_job_matches(request: JobMatchRequest):
    """
    Match candidate profile against a list of job roles.
    """
    try:
        result = match_jobs(
            request.candidate_skills,
            request.experience_level,
            request.projects,
            request.dsa_score,
            request.accuracy,
            request.job_roles,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Job matching failed: {str(e)}")


@router.post("/company")
async def analyze_company(request: CompanyAnalysisRequest):
    """
    Analyze candidate readiness for a specific dream company.
    """
    try:
        result = analyze_dream_company(
            request.company_name,
            request.candidate_skills,
            request.experience_level,
            request.projects,
            request.dsa_score,
            request.solved_count,
            request.weekly_hours,
            request.track,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Company analysis failed: {str(e)}")


@router.post("/candidates")
async def search_candidates(request: CandidateSearchRequest):
    """
    Semantic search for candidates matching a role description.
    """
    try:
        matches = find_semantic_candidates(
            request.role_description,
            request.required_skills,
            request.top_k,
        )
        return {"matches": matches}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Candidate search failed: {str(e)}")
