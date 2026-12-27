import express from 'express';
import protect from '../middleware/authMiddleware.js';
import { generateRoadmap, getRecommendations, getJobMatches } from '../controllers/aiController.js';

const router = express.Router();

// All AI endpoints require authentication
router.post('/roadmap', protect, generateRoadmap);
router.get('/recommendations', protect, getRecommendations);
router.get('/job-matches', protect, getJobMatches);

export default router;
