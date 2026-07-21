import express from 'express';
import protect from '../middleware/authMiddleware.js';
import {
    analyzeDreamCompany,
    getJobRecommendations,
    getPersonalizedDashboard,
    updateGameAnalytics
} from '../controllers/dashboardController.js';

const router = express.Router();

router.get('/me', protect, getPersonalizedDashboard);
router.post('/analytics/game-event', protect, updateGameAnalytics);
router.get('/jobs', protect, getJobRecommendations);
router.post('/dream-company', protect, analyzeDreamCompany);

export default router;
