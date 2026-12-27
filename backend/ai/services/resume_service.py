"""
Resume Intelligence Service — ATS Scanner Edition

Full pipeline: PDF → extract (pdfplumber + PyMuPDF fallback) → clean → LLM ATS analyze → structured output.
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

class SectionScore(BaseModel):
    score: int = 0
    max: int = 10
    status: str = "fail"  # pass | warn | fail
    feedback: str = ""


class KeywordAnalysis(BaseModel):
    found_keywords: list[str] = []
    missing_keywords: list[str] = []
    keyword_density_score: int = 0


class ImprovementTip(BaseModel):
    priority: str = "medium"  # high | medium | low
    tip: str = ""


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
    # ATS scores
    ats_score: int = 0
    section_scores: dict[str, SectionScore] = {}
    keyword_analysis: KeywordAnalysis = KeywordAnalysis()
    formatting_issues: list[str] = []
    improvement_tips: list[ImprovementTip] = []

    # Existing fields (kept for backward compat)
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

# Patterns that indicate PDF metadata garbage (not resume content)
_METADATA_PATTERNS = [
    re.compile(r"^/[A-Z][a-zA-Z]+\s"),          # /Author, /CreationDate, etc.
    re.compile(r"^<[0-9a-fA-F]{8,}>"),           # hex strings
    re.compile(r"/PTEX\.|/ModDate|/Producer"),    # LaTeX PDF internals
    re.compile(r"^stream$|^endstream$|^endobj$"), # raw PDF structure
    re.compile(r"^xref$|^trailer$|^startxref$"),  # PDF trailer
    re.compile(r"^\d+\s+\d+\s+obj$"),             # object references
    re.compile(r"^%%EOF"),                         # end of file marker
]


def _is_metadata_line(line: str) -> bool:
    """Check if line looks like PDF metadata rather than resume content."""
    stripped = line.strip()
    if not stripped:
        return False
    for pattern in _METADATA_PATTERNS:
        if pattern.search(stripped):
            return True
    # Lines that are mostly hex or non-printable
    printable_ratio = sum(1 for c in stripped if c.isprintable()) / max(len(stripped), 1)
    if printable_ratio < 0.6:
        return True
    return False


def _text_quality_score(text: str) -> float:
    """Score text quality 0-1. Low score = likely garbage/metadata."""
    if not text or len(text.strip()) < 20:
        return 0.0

    lines = text.strip().split("\n")
    total = len(lines)
    if total == 0:
        return 0.0

    garbage_lines = sum(1 for line in lines if _is_metadata_line(line))
    clean_ratio = 1.0 - (garbage_lines / total)

    # Check for common resume words
    lower = text.lower()
    resume_signals = ["experience", "education", "skill", "project", "university",
                      "email", "phone", "work", "intern", "develop", "engineer"]
    signal_count = sum(1 for word in resume_signals if word in lower)
    signal_score = min(1.0, signal_count / 3)

    return (clean_ratio * 0.6) + (signal_score * 0.4)


def extract_text_from_pdf(pdf_path: str) -> str:
    """Extract text from PDF file. Try pdfplumber first, fall back to PyMuPDF."""
    # Attempt 1: pdfplumber
    text = _extract_with_pdfplumber(pdf_path)
    quality = _text_quality_score(text)
    logger.info(f"pdfplumber extraction: {len(text)} chars, quality={quality:.2f}")

    if quality >= 0.5 and len(text.strip()) >= 50:
        return text

    # Attempt 2: PyMuPDF (handles LaTeX PDFs, embedded fonts better)
    logger.info("pdfplumber output low quality, trying PyMuPDF fallback...")
    fitz_text = _extract_with_pymupdf(pdf_path)
    fitz_quality = _text_quality_score(fitz_text)
    logger.info(f"PyMuPDF extraction: {len(fitz_text)} chars, quality={fitz_quality:.2f}")

    # Use whichever produced better quality
    if fitz_quality > quality and len(fitz_text.strip()) >= 50:
        return fitz_text

    # Return whichever has more content
    if len(fitz_text.strip()) > len(text.strip()):
        return fitz_text
    if len(text.strip()) >= 50:
        return text

    raise ValueError("PDF contains no extractable text. Try a text-based PDF.")


def _extract_with_pdfplumber(pdf_path: str) -> str:
    """Extract using pdfplumber."""
    text_parts = []
    try:
        with pdfplumber.open(pdf_path) as pdf:
            for page in pdf.pages:
                extracted = page.extract_text()
                if extracted:
                    text_parts.append(extracted)
    except Exception as e:
        logger.warning(f"pdfplumber failed: {e}")
        return ""
    return "\n".join(text_parts)


def _extract_with_pymupdf(pdf_path: str) -> str:
    """Extract using PyMuPDF (fitz). Better for LaTeX and complex PDFs."""
    try:
        import fitz
        text_parts = []
        with fitz.open(pdf_path) as doc:
            for page in doc:
                text = page.get_text("text")
                if text:
                    text_parts.append(text)
        return "\n".join(text_parts)
    except Exception as e:
        logger.warning(f"PyMuPDF failed: {e}")
        return ""


def extract_text_from_bytes(pdf_bytes: bytes) -> str:
    """Extract text from PDF bytes (uploaded file)."""
    import tempfile
    import os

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
    Remove PDF metadata, excess whitespace, headers/footers, page numbers.
    """
    lines = raw_text.split("\n")
    cleaned = []

    for line in lines:
        line = line.strip()
        # Skip empty lines
        if not line:
            continue
        # Skip page numbers and common headers/footers
        if re.match(r"^(page\s*\d+|^\d+$|\d+\s*/\s*\d+)$", line, re.IGNORECASE):
            continue
        if re.match(r"^(confidential|draft)$", line, re.IGNORECASE):
            continue
        # Skip PDF metadata garbage
        if _is_metadata_line(line):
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
    Full ATS resume analysis pipeline.
    1. Clean text
    2. LLM ATS analysis for structured extraction
    3. Optional skill gap analysis
    4. Return structured ResumeAnalysis
    """
    cleaned = clean_text(text)
    if len(cleaned) < 50:
        raise ValueError("Resume text too short for meaningful analysis.")

    # Truncate if too long for context window
    if len(cleaned) > 4000:
        cleaned = cleaned[:4000] + "\n[...truncated for analysis]"

    logger.info(f"Analyzing resume: {len(cleaned)} chars")

    # Step 1: ATS analysis
    try:
        role_str = target_role if target_role else "general software engineering"
        prompt = RESUME_ANALYSIS_PROMPT.format(resume_text=cleaned, target_role=role_str)
        result = llm_service.generate_json(prompt, max_new_tokens=1024)

        # Build analysis from LLM output
        section_scores = _parse_section_scores(result.get("section_scores", {}))
        keyword_analysis = _parse_keyword_analysis(result.get("keyword_analysis", {}))
        improvement_tips = _parse_improvement_tips(result.get("improvement_tips", []))

        ats_score = _safe_int(result.get("ats_score"), 0, 100)
        if ats_score == 0 and section_scores:
            ats_score = min(100, sum(s.score for s in section_scores.values()))

        # If LLM returned empty analysis (0 score, no section scores, no skills), fall back to heuristic
        tech_skills = _safe_list(result.get("technical_skills"))
        if ats_score == 0 and not section_scores and not tech_skills:
            logger.warning("LLM returned empty ATS analysis, falling back to heuristic ATS analysis...")
            return _fallback_heuristic_analysis(cleaned, target_role)

        analysis = ResumeAnalysis(
            ats_score=ats_score,
            section_scores=section_scores,
            keyword_analysis=keyword_analysis,
            formatting_issues=_safe_list(result.get("formatting_issues")),
            improvement_tips=improvement_tips,
            technical_skills=tech_skills,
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
            resume_score=ats_score,  # keep in sync
            raw_text=cleaned,
            recruiter_summary=_safe_str(result.get("recruiter_summary"), ""),
        )

        # Step 2: Skill gap analysis if target role provided
        if target_role:
            all_skills = analysis.technical_skills + analysis.languages + analysis.frameworks
            gap_prompt = SKILL_GAP_PROMPT.format(
                current_skills=", ".join(all_skills) if all_skills else "none detected",
                target_role=target_role,
                experience_level=analysis.experience_level,
            )
            try:
                gap_result = llm_service.generate_json(gap_prompt, max_new_tokens=400)
                analysis.skill_gaps = _parse_skill_gaps(gap_result.get("skill_gaps", []))
                analysis.learning_roadmap = _safe_list(gap_result.get("learning_roadmap"))
                analysis.suggested_projects = _safe_list(gap_result.get("suggested_projects"))
                analysis.career_recommendations = _safe_list(gap_result.get("career_recommendations"))
            except Exception as gap_err:
                logger.warning(f"Skill gap analysis step failed: {gap_err}")

        logger.info(f"ATS analysis complete via LLM: ats_score={analysis.ats_score}")
        return analysis

    except Exception as e:
        logger.warning(f"LLM ATS analysis failed ({e}), using heuristic ATS fallback...")
        return _fallback_heuristic_analysis(cleaned, target_role)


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


def _parse_section_scores(raw: dict) -> dict[str, SectionScore]:
    result = {}
    if not isinstance(raw, dict):
        return result
    for key, val in raw.items():
        if isinstance(val, dict):
            result[key] = SectionScore(
                score=_safe_int(val.get("score"), 0, 100),
                max=_safe_int(val.get("max"), 1, 100),
                status=_safe_str(val.get("status"), "fail"),
                feedback=_safe_str(val.get("feedback"), ""),
            )
    return result


def _parse_keyword_analysis(raw: dict) -> KeywordAnalysis:
    if not isinstance(raw, dict):
        return KeywordAnalysis()
    return KeywordAnalysis(
        found_keywords=_safe_list(raw.get("found_keywords")),
        missing_keywords=_safe_list(raw.get("missing_keywords")),
        keyword_density_score=_safe_int(raw.get("keyword_density_score"), 0, 100),
    )


def _parse_improvement_tips(raw: list) -> list[ImprovementTip]:
    result = []
    if not isinstance(raw, list):
        return result
    for item in raw:
        if isinstance(item, dict):
            result.append(ImprovementTip(
                priority=_safe_str(item.get("priority"), "medium"),
                tip=_safe_str(item.get("tip"), ""),
            ))
        elif isinstance(item, str):
            result.append(ImprovementTip(tip=item))
    return result


def _fallback_heuristic_analysis(text: str, target_role: Optional[str] = None) -> ResumeAnalysis:
    """
    Rule-based ATS analysis used when LLM API is rate-limited or offline.
    Parses cleaned text for sections, skills, contact info, and scores them.
    """
    lower = text.lower()

    # Skill catalog
    catalog = [
        "python", "javascript", "typescript", "react", "node.js", "node", "express",
        "mongodb", "sql", "postgresql", "mysql", "html", "css", "java", "c++", "c#",
        "docker", "kubernetes", "aws", "git", "github", "linux", "rest api", "graphql",
        "tailwind", "bootstrap", "redux", "next.js", "django", "flask", "fastapi",
        "data structures", "algorithms", "machine learning", "pandas", "numpy", "system design"
    ]
    found_skills = [s.title() for s in catalog if re.search(r'\b' + re.escape(s) + r'\b', lower)]

    # Contact info check
    has_email = "@" in text
    has_phone = bool(re.search(r'\+?\d[\d\s\-]{8,}\d', text))
    has_link = "github" in lower or "linkedin" in lower or "http" in lower
    contact_score = 10 if (has_email and (has_phone or has_link)) else 6 if has_email else 3
    contact_status = "pass" if contact_score >= 8 else "warn" if contact_score >= 5 else "fail"
    contact_feedback = "Contact info complete with email/links." if contact_status == "pass" else "Add phone number or GitHub/LinkedIn profile link."

    # Summary check
    has_summary = any(k in lower for k in ["summary", "objective", "profile", "about me"])
    summary_score = 9 if has_summary else 4
    summary_status = "pass" if has_summary else "warn"
    summary_feedback = "Professional summary detected." if has_summary else "Add a 2-3 sentence professional summary at the top."

    # Experience check
    has_exp = any(k in lower for k in ["experience", "internship", "work history", "employment", "developer", "engineer"])
    exp_score = 22 if has_exp else 10
    exp_status = "pass" if has_exp else "warn"
    exp_feedback = "Work or internship experience section detected." if has_exp else "Include past internships, open source, or team experience."

    # Education check
    has_edu = any(k in lower for k in ["education", "university", "college", "bachelor", "master", "b.tech", "b.s", "degree"])
    edu_score = 14 if has_edu else 5
    edu_status = "pass" if has_edu else "fail"
    edu_feedback = "Degree and institution details present." if has_edu else "Add your university, degree, and graduation year."

    # Skills check
    skills_score = min(20, max(5, len(found_skills) * 3))
    skills_status = "pass" if skills_score >= 14 else "warn"
    skills_feedback = f"Detected {len(found_skills)} technical skills." if skills_score >= 10 else "List specific programming languages and frameworks."

    # Projects check
    has_proj = any(k in lower for k in ["project", "projects", "built", "developed", "portfolio"])
    proj_score = 13 if has_proj else 5
    proj_status = "pass" if has_proj else "warn"
    proj_feedback = "Projects section found with technical impact." if has_proj else "Add 2-3 personal or course projects with tech stack details."

    # Certifications check
    has_cert = any(k in lower for k in ["certification", "certifications", "certified", "coursera", "udemy", "nptel"])
    cert_score = 4 if has_cert else 2
    cert_status = "pass" if has_cert else "warn"
    cert_feedback = "Certifications or courses included." if has_cert else "Consider adding relevant tech certifications or online courses."

    section_scores = {
        "contact_info": SectionScore(score=contact_score, max=10, status=contact_status, feedback=contact_feedback),
        "summary": SectionScore(score=summary_score, max=10, status=summary_status, feedback=summary_feedback),
        "work_experience": SectionScore(score=exp_score, max=25, status=exp_status, feedback=exp_feedback),
        "education": SectionScore(score=edu_score, max=15, status=edu_status, feedback=edu_feedback),
        "skills": SectionScore(score=skills_score, max=20, status=skills_status, feedback=skills_feedback),
        "projects": SectionScore(score=proj_score, max=15, status=proj_status, feedback=proj_feedback),
        "certifications": SectionScore(score=cert_score, max=5, status=cert_status, feedback=cert_feedback),
    }

    ats_score = sum(s.score for s in section_scores.values())

    tips = []
    if not has_email or not has_link:
        tips.append(ImprovementTip(priority="high", tip="Include your email address and LinkedIn/GitHub profile links at the top."))
    if not has_summary:
        tips.append(ImprovementTip(priority="high", tip="Add a brief 2-3 sentence Professional Summary tailored to software roles."))
    if len(found_skills) < 5:
        tips.append(ImprovementTip(priority="high", tip="Add a dedicated Technical Skills section listing languages, frameworks, and tools."))
    if not has_proj:
        tips.append(ImprovementTip(priority="medium", tip="Add 2-3 key technical projects with live links, tech stack used, and bulleted achievements."))
    if not has_exp:
        tips.append(ImprovementTip(priority="medium", tip="Highlight internships, freelance, or student developer experience with action verbs."))

    missing_kw = [k.title() for k in ["Docker", "TypeScript", "CI/CD", "REST API", "Unit Testing", "AWS"] if k.title() not in found_skills][:5]

    return ResumeAnalysis(
        ats_score=ats_score,
        section_scores=section_scores,
        keyword_analysis=KeywordAnalysis(
            found_keywords=found_skills,
            missing_keywords=missing_kw,
            keyword_density_score=min(100, len(found_skills) * 12),
        ),
        formatting_issues=[],
        improvement_tips=tips,
        technical_skills=found_skills,
        soft_skills=["Problem Solving", "Communication", "Team Collaboration"],
        languages=[s for s in found_skills if s in ["Python", "Java", "C++", "C#", "JavaScript", "TypeScript", "SQL", "Html", "Css"]],
        frameworks=[s for s in found_skills if s in ["React", "Node.js", "Express", "Django", "Flask", "Fastapi", "Next.js", "Tailwind", "Redux"]],
        experience_level="junior" if len(found_skills) < 8 else "intermediate",
        education=["Engineering / Computer Science Degree"] if has_edu else ["Self-Taught / Student"],
        certifications=["Verified Tech Courses"] if has_cert else [],
        projects=[ProjectInfo(name="Personal Portfolio / Web App", tech_stack=found_skills[:3])] if has_proj else [],
        leadership_indicators=["Team collaborator"],
        strengths=[f"Strong knowledge of {', '.join(found_skills[:3])}"] if found_skills else ["Clean resume layout"],
        weaknesses=missing_kw,
        recommended_roles=["Junior Full Stack Developer", "Frontend Developer", "Backend Developer"],
        industry_readiness_score=ats_score,
        resume_score=ats_score,
        raw_text=text,
        recruiter_summary=f"Candidate with knowledge of {', '.join(found_skills[:4]) if found_skills else 'software development'}. ATS score is {ats_score}/100.",
    )

