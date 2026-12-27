import express from 'express';
import multer from 'multer';
import FormData from 'form-data';
import { aiProxy, checkAIAvailability } from '../middleware/aiProxy.js';
import protect from '../middleware/authMiddleware.js';
import UserProfile from '../models/UserProfile.js';
import { processResumeFile } from '../services/resumeService.js';
import jwt from 'jsonwebtoken';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

const optionalVerifyToken = (req, res, next) => {
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            const token = req.headers.authorization.split(' ')[1];
            if (token && token !== 'undefined' && token !== 'null') {
                const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecret');
                req.user = { id: decoded.id };
                return next();
            }
        } catch (error) {
            // Token invalid - fallback to demo user
        }
    }
    req.user = { id: 'demo-devpath-user' };
    next();
};

router.use(optionalVerifyToken);
router.use(checkAIAvailability);

// Resume Upload & Analyze (with dual-engine: Python microservice if available, else Node Gemini/ATS engine)
router.post('/resume/upload', upload.single('resume'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No resume file uploaded.' });
    }

    let aiAnalysis = null;

    // 1. Try Python AI Microservice if active
    if (req.aiAvailable) {
        try {
            const formData = new FormData();
            formData.append('file', req.file.buffer, {
                filename: req.file.originalname,
                contentType: req.file.mimetype,
            });
            
            if (req.body.target_role) {
                formData.append('target_role', req.body.target_role);
            }
            formData.append('user_id', req.user.id);

            const response = await aiProxy.post('/api/ai/resume/upload', formData, {
                headers: { ...formData.getHeaders() },
                timeout: 30000,
            });

            if (response.data && (response.data.ats_score > 0 || response.data.technical_skills?.length > 0)) {
                aiAnalysis = response.data;
            }
        } catch (proxyError) {
            console.warn('[AI Proxy] Python microservice failed, falling back to Node AI engine:', proxyError.message);
        }
    }

    // 2. Direct Node.js Gemini / Heuristic ATS Engine Fallback
    if (!aiAnalysis) {
        try {
            aiAnalysis = await processResumeFile({
                buffer: req.file.buffer,
                originalname: req.file.originalname,
                mimetype: req.file.mimetype,
                targetRole: req.body.target_role || 'Software Engineer',
            });
        } catch (nodeAiError) {
            console.error('[AI Proxy] Node resume processing failed:', nodeAiError.message);
            return res.status(500).json({
                message: 'Failed to process resume.',
                details: nodeAiError.message,
            });
        }
    }

    // Ensure metadata
    aiAnalysis.fileName = req.file.originalname;
    if (!aiAnalysis.uploadedAt) {
        aiAnalysis.uploadedAt = new Date().toISOString();
    }

    // Cache result in MongoDB if user is a valid ObjectId
    if (req.user && req.user.id && req.user.id.match(/^[0-9a-fA-F]{24}$/)) {
        try {
            await UserProfile.findOneAndUpdate(
                { user: req.user.id },
                { 
                    $set: { 
                        resumeInsights: aiAnalysis,
                        lastAiAnalysis: new Date()
                    }
                },
                { new: true, upsert: true }
            );
        } catch (dbErr) {
            console.warn('Failed to cache resume insights in MongoDB:', dbErr.message);
        }
    }

    res.json(aiAnalysis);
});

// Resume Raw Text Analyze Endpoint
router.post('/resume/analyze', async (req, res) => {
    const { text, target_role } = req.body;
    if (!text || text.trim().length < 20) {
        return res.status(400).json({ message: 'Resume text is required and must be at least 20 characters.' });
    }

    try {
        const aiAnalysis = await processResumeFile({
            buffer: Buffer.from(text, 'utf-8'),
            originalname: 'pasted_resume.txt',
            mimetype: 'text/plain',
            targetRole: target_role || 'Software Engineer',
        });
        res.json(aiAnalysis);
    } catch (err) {
        res.status(500).json({ message: 'Text analysis failed.', details: err.message });
    }
});

// Job Matching
router.post('/match/jobs', async (req, res) => {
    try {
        const profile = await UserProfile.findOne({ user: req.user.id });
        if (!profile || !profile.resumeInsights) {
             return res.status(400).json({ message: "Upload a resume first to enable AI matching." });
        }
        
        const payload = {
            candidate_skills: profile.resumeInsights.technical_skills || profile.resumeInsights.skills || [],
            experience_level: profile.resumeInsights.experience_level || "junior",
            projects: profile.resumeInsights.projects?.map(p => (typeof p === 'string' ? p : p.name)) || [],
            dsa_score: profile.analytics?.currentScore || 0,
            accuracy: profile.analytics?.accuracy || 0,
            job_roles: req.body.job_roles || []
        };
        
        if (req.aiAvailable) {
            try {
                const response = await aiProxy.post('/api/ai/match/jobs', payload);
                return res.json(response.data);
            } catch (err) {
                console.warn('Python AI match jobs failed, using local match:', err.message);
            }
        }

        // Fallback local matching
        const candidateSkills = new Set(payload.candidate_skills.map(s => s.toLowerCase()));
        const matchedRoles = (payload.job_roles.length ? payload.job_roles : ['Frontend Developer', 'Backend Developer', 'Full Stack Engineer']).map(role => {
            const roleSkills = ['react', 'node.js', 'typescript', 'mongodb', 'docker', 'git'];
            const overlaps = roleSkills.filter(s => candidateSkills.has(s));
            const score = Math.round((overlaps.length / roleSkills.length) * 100);
            return {
                title: role,
                match_score: Math.max(45, score),
                matched_skills: overlaps,
                missing_skills: roleSkills.filter(s => !candidateSkills.has(s)),
            };
        });

        res.json({ matches: matchedRoles });
    } catch (error) {
        res.status(500).json({ message: 'AI matching failed.', details: error.message });
    }
});

// Dream Company Analysis
router.post('/match/company', async (req, res) => {
    try {
        const profile = await UserProfile.findOne({ user: req.user.id });
        if (!profile || !profile.resumeInsights) {
             return res.status(400).json({ message: "Upload a resume first for company analysis." });
        }
        
        const payload = {
            company_name: req.body.company,
            candidate_skills: profile.resumeInsights.technical_skills || profile.resumeInsights.skills || [],
            experience_level: profile.resumeInsights.experience_level || "junior",
            projects: profile.resumeInsights.projects?.map(p => (typeof p === 'string' ? p : p.name)) || [],
            dsa_score: profile.analytics?.currentScore || 0,
            solved_count: profile.analytics?.solvedCount || 0,
            weekly_hours: profile.preferences?.weeklyHours || 6,
            track: profile.preferences?.interestArea || "frontend"
        };
        
        if (req.aiAvailable) {
            try {
                const response = await aiProxy.post('/api/ai/match/company', payload);
                return res.json(response.data);
            } catch (err) {
                console.warn('Python AI match company failed, using local match:', err.message);
            }
        }

        const candidateSkills = (payload.candidate_skills || []).map(s => s.toLowerCase());
        const company = payload.company_name || 'Target Company';
        const hasCoreSkills = candidateSkills.length >= 5;
        const probability = Math.min(92, Math.max(30, candidateSkills.length * 8 + (payload.solved_count || 0) * 2));

        res.json({
            company,
            match_percentage: probability,
            probability,
            hiring_readiness: probability >= 75 ? 'Strong Candidate' : probability >= 50 ? 'Moderate Match' : 'Gap Bridging Needed',
            lacking_skills: ['System Design', 'CI/CD Pipelines', 'Distributed Systems'].filter(s => !candidateSkills.includes(s.toLowerCase())),
            prep_roadmap: [
                `Deepen practical knowledge in ${payload.candidate_skills.slice(0, 2).join(' & ') || 'key engineering tech'}.`,
                'Build 1 high-visibility production project with automated test suite and live URL.',
                'Practice timed medium/hard LeetCode problems covering dynamic programming and trees.'
            ]
        });
    } catch (error) {
        res.status(500).json({ message: 'AI company analysis failed.', details: error.message });
    }
});

export default router;
