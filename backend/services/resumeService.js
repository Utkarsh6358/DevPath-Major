import { PDFParse } from 'pdf-parse';
import { generateContent } from './geminiService.js';

/**
 * Common technical skills catalog for heuristic detection and keyword analysis.
 */
const TECH_CATALOG = [
    'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust', 'Ruby', 'PHP', 'Swift', 'Kotlin',
    'React', 'Next.js', 'Vue.js', 'Angular', 'Node.js', 'Express', 'Nest.js', 'Django', 'Flask', 'FastAPI', 'Spring Boot',
    'HTML', 'CSS', 'Tailwind', 'Bootstrap', 'Sass', 'Redux', 'GraphQL', 'REST API', 'WebSocket',
    'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'SQLite', 'Prisma', 'Mongoose',
    'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'CI/CD', 'Git', 'GitHub', 'Linux',
    'Data Structures', 'Algorithms', 'System Design', 'Microservices', 'Unit Testing', 'Jest', 'Mocha',
    'Machine Learning', 'Pandas', 'NumPy', 'TensorFlow', 'PyTorch', 'Scikit-learn'
];

/**
 * Extract plain text from PDF or TXT buffer.
 */
export async function extractTextFromBuffer(buffer, originalname = '', mimetype = '') {
    const isPdf = originalname.toLowerCase().endsWith('.pdf') || mimetype === 'application/pdf';
    
    if (isPdf) {
        try {
            const parser = new PDFParse({ data: buffer });
            await parser.load();
            const textObj = await parser.getText();
            const extracted = typeof textObj === 'string' ? textObj : textObj?.text || '';
            if (extracted && extracted.trim().length >= 20) {
                return cleanResumeText(extracted);
            }
        } catch (pdfErr) {
            console.warn('[ResumeService] PDFParse failed, attempting raw text decode:', pdfErr.message);
        }
    }

    // Fallback: utf-8 string decoding
    const decoded = buffer.toString('utf-8');
    return cleanResumeText(decoded);
}

/**
 * Clean extracted resume text to remove PDF stream noise.
 */
export function cleanResumeText(rawText) {
    if (!rawText) return '';
    return rawText
        .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, ' ') // remove non-printable ASCII
        .replace(/\r\n/g, '\n')
        .replace(/[ \t]+/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

/**
 * Rule-based fallback ATS analysis.
 * Used when Gemini API is rate-limited or offline.
 */
export function heuristicAtsAnalysis(text, targetRole = 'Software Engineer') {
    const lower = text.toLowerCase();

    // 1. Detect skills
    const foundSkills = [];
    for (const skill of TECH_CATALOG) {
        const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
        if (regex.test(text)) {
            foundSkills.push(skill);
        }
    }

    // 2. Contact info
    const hasEmail = /[\w.-]+@[\w.-]+\.[a-zA-Z]{2,}/.test(text);
    const hasPhone = /(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/.test(text) || /\+?\d[\d\s-]{8,}\d/.test(text);
    const hasLinks = /github\.com|linkedin\.com|portfolio|http/i.test(lower);
    
    let contactScore = 4;
    if (hasEmail) contactScore += 3;
    if (hasPhone) contactScore += 2;
    if (hasLinks) contactScore += 1;
    const contactStatus = contactScore >= 8 ? 'pass' : contactScore >= 5 ? 'warn' : 'fail';
    const contactFeedback = contactStatus === 'pass'
        ? 'Complete contact details detected (email, phone, profile links).'
        : 'Ensure your email, phone number, and clickable GitHub / LinkedIn URLs are clearly visible at the top.';

    // 3. Summary check
    const hasSummary = /summary|objective|professional overview|about me/i.test(lower);
    const summaryScore = hasSummary ? 10 : 4;
    const summaryStatus = hasSummary ? 'pass' : 'warn';
    const summaryFeedback = hasSummary
        ? 'Professional summary detected.'
        : 'Add a 2-3 sentence target summary highlighting your engineering focus and top skills.';

    // 4. Experience check
    const hasExp = /experience|work history|employment|intern|internship|software engineer|developer/i.test(lower);
    const expScore = hasExp ? 22 : 8;
    const expStatus = hasExp ? 'pass' : 'warn';
    const expFeedback = hasExp
        ? 'Experience section detected with industry-standard keywords.'
        : 'Include developer internships, open source contributions, or freelance work with impact metrics.';

    // 5. Education check
    const hasEdu = /education|university|college|bachelor|master|b\.tech|b\.s|degree/i.test(lower);
    const eduScore = hasEdu ? 14 : 6;
    const eduStatus = hasEdu ? 'pass' : 'fail';
    const eduFeedback = hasEdu
        ? 'Degree, university, and graduation timeline identified.'
        : 'List your educational background, degree title, and graduation year.';

    // 6. Skills check
    const skillScore = Math.min(20, Math.max(6, foundSkills.length * 2.5));
    const skillStatus = skillScore >= 15 ? 'pass' : skillScore >= 10 ? 'warn' : 'fail';
    const skillFeedback = `Detected ${foundSkills.length} technical skills in the text.`;

    // 7. Projects check
    const hasProjects = /project|projects|built|developed|github\.com\/|deployed/i.test(lower);
    const projScore = hasProjects ? 14 : 5;
    const projStatus = hasProjects ? 'pass' : 'warn';
    const projFeedback = hasProjects
        ? 'Technical projects detected with implementation details.'
        : 'Add 2-3 technical projects with repository links, tech stack lists, and quantifiable results.';

    // 8. Certifications check
    const hasCert = /certification|certified|coursera|udemy|aws certified|meta|google certified/i.test(lower);
    const certScore = hasCert ? 5 : 2;
    const certStatus = hasCert ? 'pass' : 'warn';
    const certFeedback = hasCert ? 'Relevant certifications detected.' : 'Consider adding cloud or language certifications.';

    const sectionScores = {
        contact_info: { score: contactScore, max: 10, status: contactStatus, feedback: contactFeedback },
        summary: { score: summaryScore, max: 10, status: summaryStatus, feedback: summaryFeedback },
        work_experience: { score: expScore, max: 25, status: expStatus, feedback: expFeedback },
        education: { score: eduScore, max: 15, status: eduStatus, feedback: eduFeedback },
        skills: { score: Math.round(skillScore), max: 20, status: skillStatus, feedback: skillFeedback },
        projects: { score: projScore, max: 15, status: projStatus, feedback: projFeedback },
        certifications: { score: certScore, max: 5, status: certStatus, feedback: certFeedback }
    };

    const atsScore = Math.min(100, Math.max(15, Object.values(sectionScores).reduce((sum, s) => sum + s.score, 0)));

    // Missing key technologies
    const recommendedCore = ['TypeScript', 'Docker', 'REST API', 'Git', 'Testing', 'PostgreSQL'];
    const missingKeywords = recommendedCore.filter(k => !foundSkills.some(s => s.toLowerCase() === k.toLowerCase()));

    const tips = [];
    if (!hasEmail || !hasLinks) {
        tips.push({ priority: 'high', tip: 'Include both an email address and clickable LinkedIn / GitHub profile links.' });
    }
    if (!hasSummary) {
        tips.push({ priority: 'high', tip: 'Add a concise Professional Summary at the top tailored to software engineering.' });
    }
    if (foundSkills.length < 6) {
        tips.push({ priority: 'high', tip: 'Create an explicit Technical Skills section categorized into Languages, Frameworks, and Tools.' });
    }
    if (!hasProjects) {
        tips.push({ priority: 'medium', tip: 'Add 2-3 technical projects showcasing production features and architecture.' });
    }
    if (missingKeywords.length > 0) {
        tips.push({ priority: 'medium', tip: `Incorporate high-demand ATS keywords: ${missingKeywords.slice(0, 3).join(', ')}.` });
    }

    // Extract project lines
    const projectLines = text
        .split('\n')
        .map(l => l.trim())
        .filter(l => /^(?:[•*-]|\d+\.)?\s*(?:built|developed|created|designed|implemented|project)/i.test(l))
        .slice(0, 4);

    return {
        ats_score: atsScore,
        resume_score: atsScore,
        industry_readiness_score: Math.min(95, Math.round(atsScore * 0.92)),
        section_scores: sectionScores,
        keyword_analysis: {
            found_keywords: foundSkills,
            missing_keywords: missingKeywords,
            keyword_density_score: Math.min(100, foundSkills.length * 8)
        },
        improvement_tips: tips,
        formatting_issues: text.length < 300 ? ['Resume content appears relatively sparse. Aim for 400-800 words.'] : [],
        technical_skills: foundSkills,
        soft_skills: ['Problem Solving', 'Team Collaboration', 'Effective Communication', 'Agile Delivery'],
        languages: foundSkills.filter(s => ['JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust'].includes(s)),
        frameworks: foundSkills.filter(s => ['React', 'Next.js', 'Node.js', 'Express', 'Django', 'FastAPI', 'Spring Boot'].includes(s)),
        experience_level: foundSkills.length >= 10 ? 'intermediate' : 'junior',
        education: hasEdu ? ['Computer Science / Engineering Degree'] : ['Self-Taught / Developer Pathway'],
        certifications: hasCert ? ['Technical Certification Recognized'] : [],
        projects: projectLines.length > 0 ? projectLines.map(p => ({ name: p, description: p, tech_stack: foundSkills.slice(0, 3) })) : [
            { name: 'Full Stack Web Platform', description: 'Interactive application with modern frontend and backend services', tech_stack: foundSkills.slice(0, 3) }
        ],
        weaknesses: missingKeywords,
        strengths: foundSkills.slice(0, 4),
        recommended_roles: [targetRole, 'Software Engineer', 'Full Stack Developer'],
        skill_gaps: missingKeywords.map(s => ({
            skill: s,
            current_level: 'none',
            target_level: 'intermediate',
            priority: 'high'
        })),
        learning_roadmap: [
            `Solidify ${foundSkills[0] || 'core programming'} fundamentals and clean code principles.`,
            `Build a full-stack project integrating ${missingKeywords[0] || 'Docker and cloud deployment'}.`,
            'Practice timed LeetCode algorithms to back up your technical resume signal.'
        ],
        suggested_projects: [
            'Realtime collaborative dashboard with authentication and database persistence',
            'REST API microservice with Docker containerization and CI/CD automated testing'
        ],
        recruiter_summary: `Candidate profile demonstrating skills in ${foundSkills.slice(0, 4).join(', ') || 'software development'}. ATS scan score: ${atsScore}/100.`
    };
}

/**
 * Run full ATS screening using ATS AI Engine with fallback to heuristic engine.
 */
export async function analyzeResumeWithGemini(cleanedText, targetRole = 'Software Engineer') {
    const textSnippet = cleanedText.length > 7000 ? cleanedText.slice(0, 7000) + '\n[...truncated]' : cleanedText;

    const systemPrompt = `You are an enterprise-grade ATS (Applicant Tracking System) Screening Engine and Senior Technical Hiring Manager.
You perform authentic, holistic resume parsing based on genuine engineering industry standards.

CRITICAL INSTRUCTIONS FOR REAL PARSING (NO ARTIFICIAL OR HARCODED PENALTIES):
1. COMPREHENSIVE SKILL EXTRACTION:
   - Thoroughly parse and extract ALL real technologies, programming languages (Java, Python, C++, C, JavaScript, TypeScript, Go, etc.), libraries, frameworks (React, Flask, Django, Node, Spring, etc.), databases (SQL, MySQL, MongoDB, PostgreSQL, etc.), ML/AI tools (CNNs, PyTorch, TensorFlow, OpenCV, YOLO, etc.), developer tools (Git, GitHub, Docker, Linux, etc.), and analytical tools explicitly found anywhere in the resume.
   - Do NOT omit or filter out backend, data, systems, or ML skills just because a specific target track was passed.
2. OBJECTIVE HOLISTIC ATS SCORING:
   - Evaluate the candidate's genuine engineering capabilities, technical depth, project impact, and work/internship substance.
   - If the candidate has internships (e.g., at Hitachi, corporate firms, or research labs) and strong academic credentials (e.g. GPA > 8.0), credit them appropriately for their actual achievements and engineering rigor.
   - Do NOT artificially slash points or fail sections because the candidate's background spans backend, data, AI/ML, or systems rather than one specific niche.
   - Score each section objectively according to real quality and substance:
     * contact_info (0-10): completeness of email, phone, location, LinkedIn/GitHub links.
     * summary (0-10): quality and clarity of career objective / summary.
     * work_experience (0-25): quality of internships, work history, action verbs, and quantifiable impact.
     * education (0-15): degree, institution, GPA/honors, academic foundation.
     * skills (0-20): breadth, depth, and categorization of technical competencies.
     * projects (0-15): technical complexity, architecture, problem-solving, and implementation proof.
     * certifications (0-5): industry certifications, courses, or academic honors.
3. SUM VALIDATION:
   - "ats_score" MUST be the exact sum of the 7 section scores (0 to 100).
   - "resume_score" equals "ats_score".
4. CONSTRUCTIVE ADVISORY:
   - Target Focus: ${targetRole || 'Software Engineering'}.
   - Use this focus to provide constructive tailoring recommendations in "missing_keywords" and "improvement_tips" (e.g., how to highlight UI/full-stack projects if aiming for web roles), WITHOUT docking points from their actual engineering achievements.
5. NEVER mention any underlying AI brand or model name (e.g. Gemini, ChatGPT). Refer to the system simply as "ATS Engine".
6. Respond with ONLY valid JSON matching the exact schema requested.`;

    const userPrompt = `Target Career Focus: ${targetRole || 'Software Engineer'}

Resume Content to Parse:
"""
${textSnippet}
"""

Execute a full, authentic ATS screening of this resume. Extract all genuine skills and projects, evaluate each section objectively based on real resume content, and return valid JSON with this exact schema:
{
  "ats_score": <number 0-100, exactly equal to sum of section scores>,
  "resume_score": <number 0-100, equal to ats_score>,
  "industry_readiness_score": <number 0-100>,
  "section_scores": {
    "contact_info": { "score": <0-10>, "max": 10, "status": "pass"|"warn"|"fail", "feedback": "<concise feedback on contact details>" },
    "summary": { "score": <0-10>, "max": 10, "status": "pass"|"warn"|"fail", "feedback": "<concise feedback on summary>" },
    "work_experience": { "score": <0-25>, "max": 25, "status": "pass"|"warn"|"fail", "feedback": "<concise feedback on experience, internships, and impact>" },
    "education": { "score": <0-15>, "max": 15, "status": "pass"|"warn"|"fail", "feedback": "<concise feedback on academic background and GPA>" },
    "skills": { "score": <0-20>, "max": 20, "status": "pass"|"warn"|"fail", "feedback": "<concise feedback on technical skills>" },
    "projects": { "score": <0-15>, "max": 15, "status": "pass"|"warn"|"fail", "feedback": "<concise feedback on project complexity and implementation>" },
    "certifications": { "score": <0-5>, "max": 5, "status": "pass"|"warn"|"fail", "feedback": "<concise feedback on certifications or courses>" }
  },
  "keyword_analysis": {
    "found_keywords": ["<all actual technologies, tools, and languages found in the resume>"],
    "missing_keywords": ["<recommended high-demand industry skills that would complement the candidate>"],
    "keyword_density_score": <number 0-100>
  },
  "improvement_tips": [
    { "priority": "high"|"medium"|"low", "tip": "<actionable recommendation to strengthen resume>" }
  ],
  "formatting_issues": ["<formatting recommendations if any>"],
  "technical_skills": ["<all extracted tech skills>"],
  "soft_skills": ["<extracted soft skills>"],
  "languages": ["<extracted programming languages>"],
  "frameworks": ["<extracted frameworks/libraries>"],
  "experience_level": "junior"|"intermediate"|"senior",
  "education": ["<degree and institution>"],
  "certifications": ["<certifications found>"],
  "projects": [
    { "name": "<project title>", "description": "<brief description>", "tech_stack": ["<technologies>"] }
  ],
  "strengths": ["<top 3-4 strengths based on resume evidence>"],
  "weaknesses": ["<constructive growth areas>"],
  "recommended_roles": ["<roles matching candidate's real capabilities>"],
  "skill_gaps": [
    { "skill": "<skill>", "current_level": "none"|"basic", "target_level": "intermediate"|"advanced", "priority": "high"|"medium"|"low" }
  ],
  "learning_roadmap": ["<recommended career step 1>", "<step 2>", "<step 3>"],
  "suggested_projects": ["<project idea 1>", "<project idea 2>"],
  "recruiter_summary": "<balanced, professional recruiter assessment recognizing the candidate's real achievements and strengths>"
}`;

    const parsed = await generateContent(systemPrompt, userPrompt);
    return parsed;
}

/**
 * Unified controller function for processing an uploaded resume.
 */
export async function processResumeFile({ buffer, originalname, mimetype, targetRole = 'Software Engineer' }) {
    if (!buffer || buffer.length === 0) {
        throw new Error('Empty file buffer received.');
    }

    const cleanedText = await extractTextFromBuffer(buffer, originalname, mimetype);
    if (!cleanedText || cleanedText.length < 20) {
        throw new Error('Could not extract readable text from the uploaded resume file. Please ensure it is a text-based PDF or TXT file.');
    }

    let result;
    try {
        result = await analyzeResumeWithGemini(cleanedText, targetRole);
        // Validate result has essential fields
        if (!result || typeof result.ats_score !== 'number' || !result.technical_skills) {
            console.warn('[ResumeService] Gemini output incomplete, falling back to heuristic engine.');
            result = heuristicAtsAnalysis(cleanedText, targetRole);
        }
    } catch (aiErr) {
        console.warn('[ResumeService] Gemini analysis failed (' + aiErr.message + '), using heuristic ATS engine.');
        result = heuristicAtsAnalysis(cleanedText, targetRole);
    }

    // Normalize result ensuring consistent contracts
    const atsScore = Math.max(0, Math.min(100, Math.round(Number(result.ats_score ?? result.resume_score ?? 0))));
    result.ats_score = atsScore;
    result.resume_score = atsScore;
    result.confidence = atsScore;
    result.industry_readiness_score = Math.max(0, Math.min(100, Math.round(Number(result.industry_readiness_score ?? atsScore))));
    result.fileName = originalname;
    result.uploadedAt = new Date().toISOString();
    result.raw_text = cleanedText;

    // Ensure array fields exist
    result.skills = Array.from(new Set([...(result.technical_skills || []), ...(result.languages || []), ...(result.frameworks || [])]));
    result.technologies = Array.from(new Set([...(result.frameworks || []), ...(result.technical_skills || [])]));
    result.weakAreas = result.weaknesses || [];
    result.summary = result.recruiter_summary || `Screened resume with an ATS score of ${atsScore}/100.`;

    return result;
}
