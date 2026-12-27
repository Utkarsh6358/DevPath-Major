import express from 'express';
import protect from '../middleware/authMiddleware.js';
import {
    getTopics,
    getPerformance,
    completeTopic,
    seedTopics
} from '../controllers/learningController.js';

const router = express.Router();

router.get('/topics', protect, getTopics);
router.get('/performance', protect, getPerformance);
router.post('/topics/:topicId/complete', protect, completeTopic);
router.post('/seed', seedTopics);

export default router;
