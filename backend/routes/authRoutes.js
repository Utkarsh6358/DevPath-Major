import express from 'express';
import protect from '../middleware/authMiddleware.js';
import {
    register,
    login,
    googleLogin,
    forgotPassword,
    resetPassword,
    getProfile,
    updateProfile,
    deleteAccount
} from '../controllers/authController.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/google', googleLogin);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.delete('/profile', protect, deleteAccount);
router.delete('/me', protect, deleteAccount);

export default router;
