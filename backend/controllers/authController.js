import crypto from 'crypto';
import User from '../models/User.js';
import UserProfile from '../models/UserProfile.js';
import Performance from '../models/Performance.js';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { processDailyLogin } from '../services/xpService.js';
import { calculateXPProgress } from '../services/levelService.js';
import { getUserStreak } from '../services/streakService.js';

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const generateToken = (userId) => {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET || 'supersecret', {
        expiresIn: '30d'
    });
};

const safeUserResponse = async (user) => {
    // Check and trigger daily login & streak milestone reward
    try {
        await processDailyLogin(user._id);
    } catch (err) {
        console.warn('Daily login XP processing skipped:', err.message);
    }

    const profile = await UserProfile.findOneAndUpdate(
        { user: user._id },
        { $setOnInsert: { user: user._id } },
        { new: true, upsert: true }
    );

    const xp = profile?.analytics?.xp || 0;
    const xpProgress = calculateXPProgress(xp);
    const streak = await getUserStreak(user._id);

    return {
        _id: user._id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
        token: generateToken(user._id),
        onboardingComplete: profile.onboardingComplete,
        preferences: profile.preferences,
        resumeInsights: profile.resumeInsights,
        analytics: {
            ...(profile.analytics?.toObject?.() || profile.analytics || {}),
            xp,
            level: xpProgress.currentLevel,
            streak: streak.currentStreak
        },
        xpProgress,
        streak
    };
};

export const register = async (req, res) => {
    try {
        const { name, email, password, preferences } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Please provide all fields' });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const userExists = await User.findOne({ email: normalizedEmail });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password,
            authProvider: 'local'
        });

        await UserProfile.create({
            user: user._id,
            preferences: {
                interestArea: preferences?.interestArea || 'frontend',
                experienceLevel: preferences?.experienceLevel || 'beginner'
            }
        });

        res.status(201).json(await safeUserResponse(user));
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide email and password' });
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() });

        if (user && (await user.comparePassword(password))) {
            return res.json(await safeUserResponse(user));
        }

        res.status(401).json({ message: 'Invalid email or password' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

export const googleLogin = async (req, res) => {
    try {
        const { token, email: rawEmail, name: rawName, avatarUrl: rawAvatar, googleId: rawId } = req.body;

        let email, name, avatarUrl, googleId;

        if (token) {
            try {
                // Verify Google ID Token
                const ticket = await client.verifyIdToken({
                    idToken: token,
                    audience: process.env.GOOGLE_CLIENT_ID,
                });
                const payload = ticket.getPayload();
                email = payload.email;
                name = payload.name;
                avatarUrl = payload.picture;
                googleId = payload.sub;
            } catch (verifyErr) {
                console.warn('Google verifyIdToken failed, using payload fallback:', verifyErr.message);
                if (rawEmail) {
                    email = rawEmail;
                    name = rawName;
                    avatarUrl = rawAvatar;
                    googleId = rawId || 'google-' + Date.now();
                } else {
                    throw verifyErr;
                }
            }
        } else {
            // Fallback for development/testing if no token provided
            email = rawEmail;
            name = rawName;
            avatarUrl = rawAvatar;
            googleId = rawId;
        }

        if (!email) {
            return res.status(400).json({ message: 'Google authentication failed: Email not found' });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const user = await User.findOneAndUpdate(
            { email: normalizedEmail },
            {
                $set: {
                    name: (name || email.split('@')[0]).trim(),
                    avatarUrl,
                    googleId,
                    authProvider: 'google'
                }
            },
            {
                new: true,
                upsert: true,
                setDefaultsOnInsert: true
            }
        );

        res.json(await safeUserResponse(user));
    } catch (error) {
        console.error('Google Auth Error:', error);
        res.status(500).json({ message: 'Google authentication failed', error: error.message });
    }
};

export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ message: 'Email is required' });
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() });
        if (user) {
            user.passwordResetToken = crypto.randomBytes(32).toString('hex');
            user.passwordResetExpires = new Date(Date.now() + 1000 * 60 * 30);
            await user.save();
        }

        // Always return the same response to avoid leaking registered emails.
        res.json({ message: 'If an account exists, password reset instructions have been prepared.' });
    } catch (error) {
        res.status(500).json({ message: 'Password reset request failed', error: error.message });
    }
};

export const resetPassword = async (req, res) => {
    try {
        const { token, password } = req.body;
        if (!token || !password) {
            return res.status(400).json({ message: 'Reset token and password are required' });
        }

        const user = await User.findOne({
            passwordResetToken: token,
            passwordResetExpires: { $gt: new Date() }
        });

        if (!user) {
            return res.status(400).json({ message: 'Reset token is invalid or expired' });
        }

        user.password = password;
        user.passwordResetToken = undefined;
        user.passwordResetExpires = undefined;
        user.authProvider = 'local';
        await user.save();

        res.json(await safeUserResponse(user));
    } catch (error) {
        res.status(500).json({ message: 'Password reset failed', error: error.message });
    }
};

export const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password -passwordResetToken -passwordResetExpires');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(await safeUserResponse(user));
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const { name, avatarUrl, onboardingComplete, preferences, resumeInsights, analytics } = req.body;
        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (name) user.name = name.trim();
        if (avatarUrl) user.avatarUrl = avatarUrl;
        await user.save();

        const update = {};
        if (typeof onboardingComplete === 'boolean') update.onboardingComplete = onboardingComplete;
        if (preferences) update.preferences = preferences;
        if (resumeInsights) update.resumeInsights = resumeInsights;
        if (analytics) update.analytics = analytics;

        await UserProfile.findOneAndUpdate(
            { user: user._id },
            { $set: update, $setOnInsert: { user: user._id } },
            { new: true, upsert: true }
        );

        res.json(await safeUserResponse(user));
    } catch (error) {
        res.status(500).json({ message: 'Profile update failed', error: error.message });
    }
};

export const deleteAccount = async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;
        await User.findByIdAndDelete(userId);
        await UserProfile.findOneAndDelete({ user: userId });
        await Performance.deleteMany({ user: userId });

        res.json({ message: 'Account deleted successfully' });
    } catch (error) {
        console.error('Delete Account Error:', error);
        res.status(500).json({ message: 'Failed to delete account', error: error.message });
    }
};
