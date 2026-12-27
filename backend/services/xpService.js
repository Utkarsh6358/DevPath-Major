import UserProfile from '../models/UserProfile.js';
import XPTransaction from '../models/XPTransaction.js';
import { XP_CONFIG } from '../utils/xpConfig.js';
import { calculateLevelFromXP, calculateXPProgress } from './levelService.js';
import { recordLogin, getUserStreak, getTodayDateString } from './streakService.js';

/**
 * Atomically awards XP to a user, prevents duplicate rewards via database constraints,
 * and detects level-up events.
 */
export async function awardXP(userId, { amount, source, sourceId, description, metadata = {} }) {
    if (!amount || amount <= 0) {
        return { awarded: false, reason: 'INVALID_AMOUNT', xpAwarded: 0 };
    }

    // Pre-check for duplicate transaction
    const existing = await XPTransaction.findOne({ user: userId, source, sourceId });
    if (existing) {
        return {
            awarded: false,
            reason: 'ALREADY_CLAIMED',
            xpAwarded: 0,
            transaction: existing
        };
    }

    // Retrieve or initialize user profile
    let profile = await UserProfile.findOne({ user: userId });
    if (!profile) {
        profile = new UserProfile({ user: userId });
    }
    if (!profile.analytics) {
        profile.analytics = {};
    }

    const currentXP = profile.analytics.xp || 0;
    const levelBefore = calculateLevelFromXP(currentXP);
    const newXP = currentXP + amount;
    const levelAfter = calculateLevelFromXP(newXP);

    let transaction;
    try {
        transaction = await XPTransaction.create({
            user: userId,
            amount,
            source,
            sourceId,
            description,
            levelBefore,
            levelAfter,
            totalXPAfter: newXP,
            metadata
        });
    } catch (err) {
        // Duplicate key error (11000) from MongoDB compound index
        if (err.code === 11000) {
            return {
                awarded: false,
                reason: 'ALREADY_CLAIMED',
                xpAwarded: 0
            };
        }
        throw err;
    }

    // Persist new XP and Level in user profile
    profile.analytics.xp = newXP;
    profile.analytics.currentScore = newXP;
    if (newXP > (profile.analytics.highScore || 0)) {
        profile.analytics.highScore = newXP;
    }
    await profile.save();

    const levelUp = levelAfter > levelBefore;
    const levelsGained = Math.max(0, levelAfter - levelBefore);

    return {
        awarded: true,
        xpAwarded: amount,
        totalXP: newXP,
        previousLevel: levelBefore,
        currentLevel: levelAfter,
        levelUp,
        levelsGained,
        progress: calculateXPProgress(newXP),
        description,
        transaction
    };
}

/**
 * Handles daily login XP reward and checks for 7-day streak milestone bonuses.
 */
export async function processDailyLogin(userId, date = new Date()) {
    const streakResult = await recordLogin(userId, date);

    if (!streakResult.isNewDay) {
        const profile = await UserProfile.findOne({ user: userId });
        const totalXP = profile?.analytics?.xp || 0;
        return {
            awarded: false,
            reason: 'ALREADY_LOGGED_IN_TODAY',
            streak: streakResult,
            totalXP,
            progress: calculateXPProgress(totalXP)
        };
    }

    const today = streakResult.lastLoginDate;

    // 1. Award Daily Login XP (+50 XP)
    const loginReward = await awardXP(userId, {
        amount: XP_CONFIG.DAILY_LOGIN,
        source: XP_CONFIG.SOURCES.DAILY_LOGIN,
        sourceId: `login_${today}`,
        description: `Daily Login (+${XP_CONFIG.DAILY_LOGIN} XP)`,
        metadata: { date: today }
    });

    // 2. Award 7-Day Streak Bonus if milestone reached (+500 XP)
    let streakBonusReward = null;
    if (streakResult.hitStreakMilestone) {
        streakBonusReward = await awardXP(userId, {
            amount: XP_CONFIG.STREAK_7_DAYS,
            source: XP_CONFIG.SOURCES.STREAK_BONUS,
            sourceId: `streak_milestone_${streakResult.milestoneCount}`,
            description: `${streakResult.milestoneCount}-Day Streak Milestone (+${XP_CONFIG.STREAK_7_DAYS} XP)`,
            metadata: { milestone: streakResult.milestoneCount, date: today }
        });
    }

    const totalAwarded = (loginReward.xpAwarded || 0) + (streakBonusReward?.xpAwarded || 0);
    const finalXP = streakBonusReward ? streakBonusReward.totalXP : loginReward.totalXP;
    const finalLevel = streakBonusReward ? streakBonusReward.currentLevel : loginReward.currentLevel;
    const levelUp = Boolean(loginReward.levelUp || streakBonusReward?.levelUp);
    const levelsGained = (loginReward.levelsGained || 0) + (streakBonusReward?.levelsGained || 0);

    return {
        awarded: true,
        xpAwarded: totalAwarded,
        totalXP: finalXP,
        currentLevel: finalLevel,
        levelUp,
        levelsGained,
        progress: calculateXPProgress(finalXP),
        streak: streakResult,
        loginReward,
        streakBonusReward
    };
}

/**
 * Handles regular problem solving (+50 XP) or Daily LeetCode problem solving (+100 XP).
 */
export async function processProblemSolve(userId, { slug, title, difficulty = 'Easy', isDaily = false, date = new Date() }) {
    if (!slug) {
        return { awarded: false, reason: 'MISSING_SLUG', xpAwarded: 0 };
    }

    const cleanSlug = slug.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const cleanTitle = title || cleanSlug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

    if (isDaily) {
        const today = getTodayDateString(date);
        const sourceId = `daily_${today}_${cleanSlug}`;
        const description = `Daily LeetCode Problem: ${cleanTitle} (+${XP_CONFIG.DAILY_LEETCODE} XP)`;

        return await awardXP(userId, {
            amount: XP_CONFIG.DAILY_LEETCODE,
            source: XP_CONFIG.SOURCES.DAILY_LEETCODE,
            sourceId,
            description,
            metadata: { slug: cleanSlug, title: cleanTitle, difficulty, date: today, isDaily: true }
        });
    }

    const sourceId = `problem_${cleanSlug}`;
    const description = `Solved Problem: ${cleanTitle} (+${XP_CONFIG.REGULAR_PROBLEM} XP)`;

    return await awardXP(userId, {
        amount: XP_CONFIG.REGULAR_PROBLEM,
        source: XP_CONFIG.SOURCES.REGULAR_PROBLEM,
        sourceId,
        description,
        metadata: { slug: cleanSlug, title: cleanTitle, difficulty, isDaily: false }
    });
}

/**
 * Retrieves a user's full XP progression profile and statistics.
 */
export async function getUserXPProfile(userId) {
    const profile = await UserProfile.findOne({ user: userId });
    const streak = await getUserStreak(userId);

    const totalXP = profile?.analytics?.xp || 0;
    const progress = calculateXPProgress(totalXP);

    const [regularCount, dailyCount, streakBonusCount] = await Promise.all([
        XPTransaction.countDocuments({ user: userId, source: XP_CONFIG.SOURCES.REGULAR_PROBLEM }),
        XPTransaction.countDocuments({ user: userId, source: XP_CONFIG.SOURCES.DAILY_LEETCODE }),
        XPTransaction.countDocuments({ user: userId, source: XP_CONFIG.SOURCES.STREAK_BONUS })
    ]);

    return {
        level: progress.currentLevel,
        totalXP,
        progress,
        streak: {
            currentStreak: streak.currentStreak,
            longestStreak: streak.longestStreak,
            lastLoginDate: streak.lastLoginDate,
            claimedMilestones: streak.claimedMilestones,
            nextMilestone: (Math.floor(streak.currentStreak / 7) + 1) * 7,
            daysUntilNextMilestone: 7 - (streak.currentStreak % 7 === 0 && streak.currentStreak > 0 ? 7 : streak.currentStreak % 7)
        },
        stats: {
            problemsSolved: regularCount,
            dailyLeetCodeSolved: dailyCount,
            streakMilestonesAchieved: streakBonusCount,
            totalLogins: streak.totalLogins
        }
    };
}

/**
 * Returns a user's chronological XP transaction history.
 */
export async function getXPHistory(userId, { limit = 20, skip = 0 } = {}) {
    const clampedLimit = Math.min(100, Math.max(1, Number(limit) || 20));
    const clampedSkip = Math.max(0, Number(skip) || 0);

    const [transactions, total] = await Promise.all([
        XPTransaction.find({ user: userId })
            .sort({ createdAt: -1 })
            .skip(clampedSkip)
            .limit(clampedLimit)
            .lean(),
        XPTransaction.countDocuments({ user: userId })
    ]);

    return {
        transactions,
        total,
        limit: clampedLimit,
        skip: clampedSkip
    };
}
