import express from 'express';
import protect, { optionalAuth } from '../middleware/authMiddleware.js';
import {
    getCategories,
    getTopics,
    startSession,
    saveAnswer,
    submitSession,
    getSessionReview,
    getUserAptitudeStats
} from '../controllers/aptitudeController.js';

const router = express.Router();

// Category and topic discovery (optional auth to attach personalized mastery metrics)
router.get('/categories', optionalAuth, getCategories);
router.get('/topics', optionalAuth, getTopics);

// User Aptitude Stats
router.get('/stats', protect, getUserAptitudeStats);

// Practice Session Lifecycle
router.post('/session/start', protect, startSession);
router.post('/session/:sessionId/answer', protect, saveAnswer);
router.post('/session/:sessionId/submit', protect, submitSession);
router.get('/session/:sessionId/review', protect, getSessionReview);

export default router;
