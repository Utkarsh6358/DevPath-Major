import {
    getUserXPProfile,
    getXPHistory,
    processDailyLogin,
    processProblemSolve
} from '../services/xpService.js';
import { getLevelTable } from '../services/levelService.js';

// GET /api/v1/xp/profile
export const getXPProfile = async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;
        const profile = await getUserXPProfile(userId);
        res.json(profile);
    } catch (error) {
        console.error('Error fetching XP profile:', error);
        res.status(500).json({ message: 'Failed to fetch XP profile', error: error.message });
    }
};

// GET /api/v1/xp/history
export const getXPHistoryController = async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;
        const { limit, skip } = req.query;
        const history = await getXPHistory(userId, { limit, skip });
        res.json(history);
    } catch (error) {
        console.error('Error fetching XP history:', error);
        res.status(500).json({ message: 'Failed to fetch XP history', error: error.message });
    }
};

// GET /api/v1/xp/table
export const getLevelTableController = (req, res) => {
    try {
        const table = getLevelTable();
        res.json(table);
    } catch (error) {
        console.error('Error fetching level table:', error);
        res.status(500).json({ message: 'Failed to fetch level table', error: error.message });
    }
};

// POST /api/v1/xp/claim-login
export const claimLoginXP = async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;
        const result = await processDailyLogin(userId);
        res.json(result);
    } catch (error) {
        console.error('Error claiming login XP:', error);
        res.status(500).json({ message: 'Failed to claim login XP', error: error.message });
    }
};

// POST /api/v1/xp/solve-problem
export const solveProblemXP = async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;
        const { slug, title, difficulty } = req.body || {};

        if (!slug) {
            return res.status(400).json({ message: 'Problem slug is required' });
        }

        const result = await processProblemSolve(userId, {
            slug,
            title,
            difficulty: difficulty || 'Easy',
            isDaily: false
        });

        res.json(result);
    } catch (error) {
        console.error('Error recording problem solve XP:', error);
        res.status(500).json({ message: 'Failed to record problem XP', error: error.message });
    }
};

// POST /api/v1/xp/solve-daily
export const solveDailyXP = async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;
        const { slug, title, difficulty } = req.body || {};

        if (!slug) {
            return res.status(400).json({ message: 'Problem slug is required' });
        }

        const result = await processProblemSolve(userId, {
            slug,
            title,
            difficulty: difficulty || 'Medium',
            isDaily: true
        });

        res.json(result);
    } catch (error) {
        console.error('Error recording Daily LeetCode solve XP:', error);
        res.status(500).json({ message: 'Failed to record Daily LeetCode XP', error: error.message });
    }
};
