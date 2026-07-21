import express from 'express';
import multer from 'multer';
import FormData from 'form-data';
import { aiProxy, checkAIAvailability } from '../middleware/aiProxy.js';
import protect from '../middleware/authMiddleware.js';
const verifyToken = protect;
import UserProfile from '../models/UserProfile.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.use(verifyToken);
router.use(checkAIAvailability);

// Resume Upload & Analyze
router.post('/resume/upload', upload.single('resume'), async (req, res) => {
    if (!req.aiAvailable) {
        return res.status(503).json({ message: 'AI processing service is currently offline.' });
    }
    
    if (!req.file) {
        return res.status(400).json({ message: 'No resume file uploaded.' });
    }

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
            headers: { ...formData.getHeaders() }
        });

        const aiAnalysis = response.data;
        
        // Cache result in MongoDB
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

        res.json(aiAnalysis);
    } catch (error) {
        console.error('AI Proxy Resume Error:', error.message);
        res.status(500).json({ message: 'Failed to process resume via AI.', details: error.response?.data || error.message });
    }
});


// Job Matching
router.post('/match/jobs', async (req, res) => {
    if (!req.aiAvailable) {
        return res.status(503).json({ message: 'AI matching service offline.' });
    }
    
    try {
        const profile = await UserProfile.findOne({ user: req.user.id });
        if (!profile || !profile.resumeInsights) {
             return res.status(400).json({ message: "Upload a resume first to enable AI matching." });
        }
        
        const payload = {
            candidate_skills: profile.resumeInsights.technical_skills || [],
            experience_level: profile.resumeInsights.experience_level || "junior",
            projects: profile.resumeInsights.projects?.map(p => p.name) || [],
            dsa_score: profile.analytics?.currentScore || 0,
            accuracy: profile.analytics?.accuracy || 0,
            job_roles: req.body.job_roles || []
        };
        
        const response = await aiProxy.post('/api/ai/match/jobs', payload);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ message: 'AI matching failed.', details: error.message });
    }
});


// Dream Company Analysis
router.post('/match/company', async (req, res) => {
     if (!req.aiAvailable) {
        return res.status(503).json({ message: 'AI company analysis offline.' });
    }
    
    try {
        const profile = await UserProfile.findOne({ user: req.user.id });
        if (!profile || !profile.resumeInsights) {
             return res.status(400).json({ message: "Upload a resume first for company analysis." });
        }
        
        const payload = {
            company_name: req.body.company,
            candidate_skills: profile.resumeInsights.technical_skills || [],
            experience_level: profile.resumeInsights.experience_level || "junior",
            projects: profile.resumeInsights.projects?.map(p => p.name) || [],
            dsa_score: profile.analytics?.currentScore || 0,
            solved_count: profile.analytics?.solvedCount || 0,
            weekly_hours: profile.preferences?.weeklyHours || 6,
            track: profile.preferences?.interestArea || "frontend"
        };
        
        const response = await aiProxy.post('/api/ai/match/company', payload);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ message: 'AI company analysis failed.', details: error.message });
    }
});


export default router;
