"""
Dream Company Analysis Service.
Uses LLM to evaluate candidate readiness for specific top-tier companies.
"""

import logging
from typing import Optional

from services.llm_service import llm_service
from services.prompt_templates import COMPANY_ANALYSIS_PROMPT

logger = logging.getLogger(__name__)


def analyze_dream_company(
    company_name: str,
    candidate_skills: list[str],
    experience_level: str,
    projects: list[str],
    dsa_score: int,
    solved_count: int,
    weekly_hours: int,
    track: str,
) -> dict:
    """
    Generate realistic analysis of candidate's chances at a specific company.
    """
    logger.info(f"Analyzing readiness for {company_name}")

    prompt = COMPANY_ANALYSIS_PROMPT.format(
        company=company_name,
        skills=", ".join(candidate_skills) if candidate_skills else "none",
        experience_level=experience_level,
        projects=", ".join(projects) if projects else "none",
        dsa_score=dsa_score,
        solved_count=solved_count,
        weekly_hours=weekly_hours,
        track=track,
    )

    result = llm_service.generate_json(prompt, max_new_tokens=400)
    return result
