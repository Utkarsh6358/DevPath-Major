"""
Prompt templates for TinyLlama chat format.

All prompts enforce JSON output with explicit schema.
Hallucination reduction: explicit instruction to only use provided text.
"""


RESUME_ANALYSIS_PROMPT = """You are a senior technical recruiter AI. Analyze the following resume text.

RULES:
- Only use information PRESENT in the resume text. Do NOT invent or assume anything.
- If a field cannot be determined, use an empty list or "unknown".
- Respond with ONLY valid JSON. No markdown, no explanation, no preamble.

Resume Text:
{resume_text}

Respond with this exact JSON structure:
{{
  "technical_skills": ["list of technical skills found"],
  "soft_skills": ["list of soft skills found"],
  "languages": ["programming languages found"],
  "frameworks": ["frameworks and libraries found"],
  "experience_level": "junior|mid|senior",
  "education": ["degrees, universities, courses found"],
  "certifications": ["certifications found"],
  "projects": [
    {{"name": "project name", "description": "brief desc", "tech_stack": ["techs used"]}}
  ],
  "leadership_indicators": ["any leadership/mentoring/team lead signals"],
  "strengths": ["top 3-5 strengths based on resume evidence"],
  "weaknesses": ["top 3-5 gaps or missing areas"],
  "recommended_roles": ["3-5 job roles this candidate fits"],
  "industry_readiness_score": 0,
  "resume_score": 0
}}

Where scores are 0-100 integers based on resume quality and completeness.
JSON only:"""


SKILL_GAP_PROMPT = """You are a career advisor AI. Given a candidate's current skills and their target role, identify skill gaps.

RULES:
- Only use provided information. Do not invent skills the candidate has.
- Respond with ONLY valid JSON.

Current Skills: {current_skills}
Target Role: {target_role}
Experience Level: {experience_level}

Respond with this exact JSON structure:
{{
  "skill_gaps": [
    {{"skill": "skill name", "current_level": "none|basic|intermediate|advanced", "target_level": "intermediate|advanced|expert", "priority": "high|medium|low"}}
  ],
  "learning_roadmap": ["ordered list of learning steps"],
  "suggested_projects": ["project ideas to fill gaps"],
  "career_recommendations": ["actionable career advice"],
  "estimated_readiness_weeks": 0
}}

JSON only:"""


JOB_MATCH_PROMPT = """You are a job matching AI. Match the candidate profile to potential job roles.

RULES:
- Score matches honestly based on skill overlap and experience.
- Respond with ONLY valid JSON.

Candidate Profile:
- Skills: {skills}
- Experience Level: {experience_level}
- Projects: {projects}
- DSA Score: {dsa_score}/100
- Coding Accuracy: {accuracy}%

Job Roles to Match:
{job_roles}

Respond with this exact JSON structure:
{{
  "matches": [
    {{
      "role": "job role name",
      "match_percentage": 0,
      "matching_skills": ["skills that match"],
      "missing_skills": ["skills candidate lacks"],
      "interview_readiness": "not_ready|preparing|ready|strong",
      "recommended_prep": ["preparation steps"]
    }}
  ],
  "overall_market_readiness": 0,
  "strongest_direction": "the role direction with highest match"
}}

JSON only:"""


COMPANY_ANALYSIS_PROMPT = """You are a tech career advisor AI. Analyze a candidate's readiness for a specific company.

RULES:
- Be realistic about hiring bars at major tech companies.
- Base analysis only on provided candidate data.
- Respond with ONLY valid JSON.

Target Company: {company}

Candidate Profile:
- Skills: {skills}
- Experience Level: {experience_level}
- Projects: {projects}
- DSA Performance: {dsa_score}/100 accuracy, {solved_count} problems solved
- Learning Velocity: {weekly_hours} hours/week
- Current Track: {track}

Respond with this exact JSON structure:
{{
  "company": "{company}",
  "readiness_percentage": 0,
  "hiring_probability": "low|medium|high",
  "match_summary": "2-3 sentence assessment",
  "missing_skills": ["skills needed for this company"],
  "improvement_plan": ["ordered action items"],
  "recommended_projects": ["projects to strengthen candidacy"],
  "interview_prep": ["specific prep recommendations"],
  "estimated_prep_weeks": 0,
  "strengths_for_company": ["what candidate already has going for them"]
}}

JSON only:"""


CANDIDATE_SUMMARY_PROMPT = """You are a recruiter AI. Generate a brief recruiter-style candidate summary.

RULES:
- Professional tone, concise.
- Only use provided data.
- Respond with ONLY valid JSON.

Candidate Data:
- Name: {name}
- Skills: {skills}
- Experience: {experience_level}
- Projects: {projects}
- DSA Accuracy: {accuracy}%
- Resume Score: {resume_score}/100

Respond with:
{{
  "headline": "one-line candidate headline",
  "summary": "2-3 sentence recruiter summary",
  "top_skills": ["top 5 skills"],
  "culture_signals": ["teamwork/leadership/initiative indicators"],
  "risk_flags": ["concerns a recruiter might note"],
  "recommended_for": ["roles/companies this candidate fits"]
}}

JSON only:"""
