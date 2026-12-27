import express from 'express';
import protect from '../middleware/authMiddleware.js';
import {
    getXPProfile,
    getXPHistoryController,
    getLevelTableController,
    claimLoginXP,
    solveProblemXP,
    solveDailyXP
} from '../controllers/xpController.js';

const router = express.Router();

// Public / General routes
router.get('/table', getLevelTableController);

// Protected routes (User JWT required)
router.get('/profile', protect, getXPProfile);
router.get('/history', protect, getXPHistoryController);
router.post('/claim-login', protect, claimLoginXP);
router.post('/solve-problem', protect, solveProblemXP);
router.post('/solve-daily', protect, solveDailyXP);

export default router;
