import express from 'express';
import protect from '../middleware/authMiddleware.js';
import { getRoadmap, initializeRoadmap, updateRoadmapProblem, getRoadmapSuggestions } from '../controllers/roadmapController.js';

const router = express.Router();

router.get('/', protect, getRoadmap);
router.post('/init', protect, initializeRoadmap);
router.post('/solve', protect, updateRoadmapProblem);
router.patch('/problem', protect, updateRoadmapProblem);
router.get('/suggestions', protect, getRoadmapSuggestions);

export default router;
