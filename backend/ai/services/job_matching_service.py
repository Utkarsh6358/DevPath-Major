"""
AI Job Matching Service.
Matches candidate profiles against job roles using embeddings + LLM reasoning.
"""

import logging
from typing import Optional

from services.llm_service import llm_service
from services.vectorstore_service import vectorstore_service
from services.prompt_templates import JOB_MATCH_PROMPT

logger = logging.getLogger(__name__)


def match_jobs(
    candidate_skills: list[str],
    experience_level: str,
    projects: list[str],
    dsa_score: int,
    accuracy: float,
    job_roles: list[dict],
) -> dict:
    """
    Match candidate against specific job roles using LLM.
    Returns structured match percentages and missing skills.
    """
    logger.info(f"Matching candidate with {len(candidate_skills)} skills to {len(job_roles)} roles.")

    # Format job roles for prompt
    roles_text = ""
    for job in job_roles:
        roles_text += f"- Title: {job.get('title')}\n"
        roles_text += f"  Company: {job.get('company')}\n"
        roles_text += f"  Required Skills: {', '.join(job.get('requiredSkills', []))}\n"
        roles_text += f"  Level: {job.get('level')}\n\n"

    prompt = JOB_MATCH_PROMPT.format(
        skills=", ".join(candidate_skills) if candidate_skills else "none",
        experience_level=experience_level,
        projects=", ".join(projects) if projects else "none",
        dsa_score=dsa_score,
        accuracy=accuracy,
        job_roles=roles_text.strip(),
    )

    result = llm_service.generate_json(prompt, max_new_tokens=600)
    return result


def find_semantic_candidates(role_description: str, required_skills: list[str], top_k: int = 5) -> list[dict]:
    """
    Find best matching candidates in ChromaDB based on role description.
    """
    # Create rich query embedding
    query = f"Role: {role_description}\nRequired Skills: {', '.join(required_skills)}"
    matches = vectorstore_service.get_candidates_for_role(query, top_k=top_k)

    return matches
