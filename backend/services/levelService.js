import { XP_CONFIG } from '../utils/xpConfig.js';

/**
 * Calculates the cumulative XP required to reach a specific level.
 * Level 1 requires 0 XP.
 * For Level 2..100: Math.round(A * (L - 1)^B + C * (L - 1))
 */
export function calculateXPRequiredForLevel(level) {
    const clampedLevel = Math.max(1, Math.min(XP_CONFIG.MAX_LEVEL, Math.floor(level || 1)));
    if (clampedLevel === 1) return 0;

    const A = XP_CONFIG.CURVE_COEFFICIENT;
    const B = XP_CONFIG.CURVE_EXPONENT;
    const C = XP_CONFIG.LINEAR_COEFFICIENT;

    const diff = clampedLevel - 1;
    return Math.round(A * Math.pow(diff, B) + C * diff);
}

/**
 * Calculates the cumulative XP required to reach the level after the given level.
 */
export function calculateXPForNextLevel(level) {
    const clampedLevel = Math.max(1, Math.min(XP_CONFIG.MAX_LEVEL, Math.floor(level || 1)));
    if (clampedLevel >= XP_CONFIG.MAX_LEVEL) {
        return calculateXPRequiredForLevel(XP_CONFIG.MAX_LEVEL);
    }
    return calculateXPRequiredForLevel(clampedLevel + 1);
}

// Pre-computed level boundaries for fast O(1) binary search
const LEVEL_TABLE = Array.from({ length: XP_CONFIG.MAX_LEVEL }, (_, i) => {
    const lvl = i + 1;
    return {
        level: lvl,
        cumulativeXP: calculateXPRequiredForLevel(lvl)
    };
});

/**
 * Determines a user's level based on total earned XP.
 * Level is capped at MAX_LEVEL (100).
 */
export function calculateLevelFromXP(totalXP) {
    const xp = Math.max(0, Math.floor(totalXP || 0));

    if (xp >= LEVEL_TABLE[LEVEL_TABLE.length - 1].cumulativeXP) {
        return XP_CONFIG.MAX_LEVEL;
    }

    let low = 0;
    let high = LEVEL_TABLE.length - 1;
    let currentLevel = 1;

    while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        if (LEVEL_TABLE[mid].cumulativeXP <= xp) {
            currentLevel = LEVEL_TABLE[mid].level;
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }

    return currentLevel;
}

/**
 * Returns detailed progression information for a user given their total XP.
 */
export function calculateXPProgress(totalXP) {
    const xp = Math.max(0, Math.floor(totalXP || 0));
    const currentLevel = calculateLevelFromXP(xp);
    const isMaxLevel = currentLevel >= XP_CONFIG.MAX_LEVEL;

    const xpForCurrentLevel = calculateXPRequiredForLevel(currentLevel);
    const xpForNextLevel = isMaxLevel ? xpForCurrentLevel : calculateXPRequiredForLevel(currentLevel + 1);

    const levelSpan = Math.max(1, xpForNextLevel - xpForCurrentLevel);
    const xpIntoLevel = isMaxLevel ? (xp - xpForCurrentLevel) : Math.max(0, xp - xpForCurrentLevel);
    const xpRemaining = isMaxLevel ? 0 : Math.max(0, xpForNextLevel - xp);

    const rawPercentage = isMaxLevel ? 100 : (xpIntoLevel / levelSpan) * 100;
    const percentage = Math.min(100, Math.max(0, Math.round(rawPercentage * 10) / 10));

    return {
        currentLevel,
        currentXP: xp,
        xpForCurrentLevel,
        xpForNextLevel,
        xpIntoLevel,
        xpRemaining,
        percentage,
        isMaxLevel
    };
}

/**
 * Returns the entire 100-level progression table.
 */
export function getLevelTable() {
    let prev = 0;
    return LEVEL_TABLE.map((entry) => {
        const xpFromPrevious = entry.level === 1 ? 0 : entry.cumulativeXP - prev;
        prev = entry.cumulativeXP;
        return {
            level: entry.level,
            cumulativeXP: entry.cumulativeXP,
            xpFromPrevious
        };
    });
}
