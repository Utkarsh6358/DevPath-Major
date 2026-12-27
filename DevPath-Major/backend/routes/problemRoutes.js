import express from 'express';
import protect from '../middleware/authMiddleware.js';
import { getProblems, getProblemById, evaluateCode } from '../controllers/problemController.js';

const router = express.Router();

router.get('/', protect, getProblems);
router.get('/:id', protect, getProblemById);
router.post('/evaluate', protect, evaluateCode);

export default router;
