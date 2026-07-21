"""
Resume Intelligence Service

Full pipeline: PDF → extract → clean → LLM analyze → structured output.
"""

import logging
import re
from typing import Optional
from pathlib import Path

import pdfplumber
from pydantic import BaseModel

from services.llm_service import llm_service
from services.prompt_templates import (
    RESUME_ANALYSIS_PROMPT,
    SKILL_GAP_PROMPT,
    CANDIDATE_SUMMARY_PROMPT,
)

logger = logging.getLogger(__name__)


# ── Response Models ──

class ProjectInfo(BaseModel):
    name: str = ""
    description: str = ""
    tech_stack: list[str] = []


class SkillGap(BaseModel):
    skill: str
    current_level: str = "none"
    target_level: str = "intermediate"
    priority: str = "medium"


class ResumeAnalysis(BaseModel):
    technical_skills: list[str] = []
    soft_skills: list[str] = []
    languages: list[str] = []
    frameworks: list[str] = []
    experience_level: str = "junior"
    education: list[str] = []
    certifications: list[str] = []
    projects: list[ProjectInfo] = []
    leadership_indicators: list[str] = []
    strengths: list[str] = []
    weaknesses: list[str] = []
    recommended_roles: list[str] = []
    industry_readiness_score: int = 0
    resume_score: int = 0
    skill_gaps: list[SkillGap] = []
    learning_roadmap: list[str] = []
    suggested_projects: list[str] = []
    career_recommendations: list[str] = []
    raw_text: str = ""
    recruiter_summary: str = ""


# ── Text Extraction ──

def extract_text_from_pdf(pdf_path: str) -> str:
    """Extract text from PDF file using pdfplumber."""
    text_parts = []
    try:
        with pdfplumber.open(pdf_path) as pdf:
            for page in pdf.pages:
                extracted = page.extract_text()
                if extracted:
                    text_parts.append(extracted)
    except Exception as e:
        logger.error(f"PDF extraction failed: {e}")
        raise ValueError(f"Could not extract text from PDF: {e}")

    if not text_parts:
        raise ValueError("PDF contains no extractable text.")

    return "\n".join(text_parts)


def extract_text_from_bytes(pdf_bytes: bytes) -> str:
    """Extract text from PDF bytes (uploaded file)."""
    import tempfile
    import os

    # Write to temp file for pdfplumber
    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as tmp:
            tmp.write(pdf_bytes)
            tmp_path = tmp.name
        return extract_text_from_pdf(tmp_path)
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.unlink(tmp_path)


# ── Text Cleaning ──

def clean_text(raw_text: str) -> str:
    """
    Clean extracted resume text.
    Remove excess whitespace, headers/footers, page numbers.
    """
    lines = raw_text.split("\n")
    cleaned = []

    for line in lines:
        line = line.strip()
        # Skip empty lines, page numbers, common headers/footers
        if not line:
            continue
        if re.match(r"^(page\s*\d+|^\d+$|\d+\s*/\s*\d+)$", line, re.IGNORECASE):
            continue
        if re.match(r"^(confidential|draft|resume|curriculum vitae)$", line, re.IGNORECASE):
            continue
        cleaned.append(line)

    text = "\n".join(cleaned)
    # Collapse multiple spaces
    text = re.sub(r" {2,}", " ", text)
    # Collapse multiple newlines
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


# ── Core Analysis ──

def analyze_resume(text: str, target_role: Optional[str] = None) -> ResumeAnalysis:
    """
    Full resume analysis pipeline.
    1. Clean text
    2. LLM analysis for structured extraction
    3. Optional skill gap analysis
    4. Return structured ResumeAnalysis
    """
    cleaned = clean_text(text)
    if len(cleaned) < 50:
        raise ValueError("Resume text too short for meaningful analysis.")

    # Truncate if too long for context window
    if len(cleaned) > 3000:
        cleaned = cleaned[:3000] + "\n[...truncated for analysis]"

    logger.info(f"Analyzing resume: {len(cleaned)} chars")

    # Step 1: Core analysis
    prompt = RESUME_ANALYSIS_PROMPT.format(resume_text=cleaned)
    result = llm_service.generate_json(prompt, max_new_tokens=512)

    # Build base analysis from LLM output
    analysis = ResumeAnalysis(
        technical_skills=_safe_list(result.get("technical_skills")),
        soft_skills=_safe_list(result.get("soft_skills")),
        languages=_safe_list(result.get("languages")),
        frameworks=_safe_list(result.get("frameworks")),
        experience_level=_safe_str(result.get("experience_level"), "junior"),
        education=_safe_list(result.get("education")),
        certifications=_safe_list(result.get("certifications")),
        projects=_parse_projects(result.get("projects", [])),
        leadership_indicators=_safe_list(result.get("leadership_indicators")),
        strengths=_safe_list(result.get("strengths")),
        weaknesses=_safe_list(result.get("weaknesses")),
        recommended_roles=_safe_list(result.get("recommended_roles")),
        industry_readiness_score=_safe_int(result.get("industry_readiness_score"), 0, 100),
        resume_score=_safe_int(result.get("resume_score"), 0, 100),
        raw_text=cleaned,
    )

    # Step 2: Skill gap analysis if target role provided
    if target_role:
        all_skills = analysis.technical_skills + analysis.languages + analysis.frameworks
        gap_prompt = SKILL_GAP_PROMPT.format(
            current_skills=", ".join(all_skills) if all_skills else "none detected",
            target_role=target_role,
            experience_level=analysis.experience_level,
        )
        gap_result = llm_service.generate_json(gap_prompt, max_new_tokens=400)

        analysis.skill_gaps = _parse_skill_gaps(gap_result.get("skill_gaps", []))
        analysis.learning_roadmap = _safe_list(gap_result.get("learning_roadmap"))
        analysis.suggested_projects = _safe_list(gap_result.get("suggested_projects"))
        analysis.career_recommendations = _safe_list(gap_result.get("career_recommendations"))

    logger.info(f"Analysis complete: score={analysis.resume_score}, skills={len(analysis.technical_skills)}")
    return analysis


def generate_candidate_summary(
    name: str,
    skills: list[str],
    experience_level: str,
    projects: list[str],
    accuracy: float,
    resume_score: int,
) -> dict:
    """Generate recruiter-style candidate summary."""
    prompt = CANDIDATE_SUMMARY_PROMPT.format(
        name=name,
        skills=", ".join(skills) if skills else "none",
        experience_level=experience_level,
        projects=", ".join(projects) if projects else "none",
        accuracy=accuracy,
        resume_score=resume_score,
    )
    return llm_service.generate_json(prompt, max_new_tokens=300)


# ── Helpers ──

def _safe_list(value) -> list[str]:
    if isinstance(value, list):
        return [str(item) for item in value if item]
    return []


def _safe_str(value, default: str = "") -> str:
    if isinstance(value, str) and value.strip():
        return value.strip()
    return default


def _safe_int(value, min_val: int = 0, max_val: int = 100) -> int:
    try:
        v = int(value)
        return max(min_val, min(max_val, v))
    except (TypeError, ValueError):
        return min_val


def _parse_projects(raw: list) -> list[ProjectInfo]:
    result = []
    for item in raw:
        if isinstance(item, dict):
            result.append(ProjectInfo(
                name=_safe_str(item.get("name"), "Unnamed"),
                description=_safe_str(item.get("description")),
                tech_stack=_safe_list(item.get("tech_stack")),
            ))
        elif isinstance(item, str):
            result.append(ProjectInfo(name=item))
    return result


def _parse_skill_gaps(raw: list) -> list[SkillGap]:
    result = []
    for item in raw:
        if isinstance(item, dict):
            result.append(SkillGap(
                skill=_safe_str(item.get("skill"), "unknown"),
                current_level=_safe_str(item.get("current_level"), "none"),
                target_level=_safe_str(item.get("target_level"), "intermediate"),
                priority=_safe_str(item.get("priority"), "medium"),
            ))
    return result
