export const XP_CONFIG = {
  DAILY_LOGIN: 50,
  STREAK_7_DAYS: 500,
  REGULAR_PROBLEM: 50,
  DAILY_LEETCODE: 100,
  APTITUDE_CORRECT_ANSWER: 5,
  MAX_LEVEL: 100,
  CURVE_EXPONENT: 1.8,
  CURVE_COEFFICIENT: 35,
  LINEAR_COEFFICIENT: 65,
  SOURCES: {
    DAILY_LOGIN: 'DAILY_LOGIN',
    STREAK_BONUS: 'STREAK_BONUS',
    REGULAR_PROBLEM: 'REGULAR_PROBLEM',
    DAILY_LEETCODE: 'DAILY_LEETCODE',
    APTITUDE_SESSION: 'APTITUDE_SESSION',
  },
} as const;

export interface XPProgressDetails {
  currentLevel: number;
  currentXP: number;
  xpForCurrentLevel: number;
  xpForNextLevel: number;
  xpIntoLevel: number;
  xpRemaining: number;
  percentage: number;
  isMaxLevel: boolean;
}

export interface LevelTableEntry {
  level: number;
  cumulativeXP: number;
  xpFromPrevious: number;
}

export function calculateXPRequiredForLevel(level: number): number {
  const clampedLevel = Math.max(1, Math.min(XP_CONFIG.MAX_LEVEL, Math.floor(level || 1)));
  if (clampedLevel === 1) return 0;

  const A = XP_CONFIG.CURVE_COEFFICIENT;
  const B = XP_CONFIG.CURVE_EXPONENT;
  const C = XP_CONFIG.LINEAR_COEFFICIENT;

  const diff = clampedLevel - 1;
  return Math.round(A * Math.pow(diff, B) + C * diff);
}

export function calculateXPForNextLevel(level: number): number {
  const clampedLevel = Math.max(1, Math.min(XP_CONFIG.MAX_LEVEL, Math.floor(level || 1)));
  if (clampedLevel >= XP_CONFIG.MAX_LEVEL) {
    return calculateXPRequiredForLevel(XP_CONFIG.MAX_LEVEL);
  }
  return calculateXPRequiredForLevel(clampedLevel + 1);
}

const LEVEL_BOUNDARIES = Array.from({ length: XP_CONFIG.MAX_LEVEL }, (_, i) => {
  const lvl = i + 1;
  return {
    level: lvl,
    cumulativeXP: calculateXPRequiredForLevel(lvl),
  };
});

export function calculateLevelFromXP(totalXP: number): number {
  const xp = Math.max(0, Math.floor(totalXP || 0));

  if (xp >= LEVEL_BOUNDARIES[LEVEL_BOUNDARIES.length - 1].cumulativeXP) {
    return XP_CONFIG.MAX_LEVEL;
  }

  let low = 0;
  let high = LEVEL_BOUNDARIES.length - 1;
  let currentLevel = 1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (LEVEL_BOUNDARIES[mid].cumulativeXP <= xp) {
      currentLevel = LEVEL_BOUNDARIES[mid].level;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return currentLevel;
}

export function calculateXPProgress(totalXP: number): XPProgressDetails {
  const xp = Math.max(0, Math.floor(totalXP || 0));
  const currentLevel = calculateLevelFromXP(xp);
  const isMaxLevel = currentLevel >= XP_CONFIG.MAX_LEVEL;

  const xpForCurrentLevel = calculateXPRequiredForLevel(currentLevel);
  const xpForNextLevel = isMaxLevel ? xpForCurrentLevel : calculateXPRequiredForLevel(currentLevel + 1);

  const levelSpan = Math.max(1, xpForNextLevel - xpForCurrentLevel);
  const xpIntoLevel = isMaxLevel ? xp - xpForCurrentLevel : Math.max(0, xp - xpForCurrentLevel);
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
    isMaxLevel,
  };
}

export function getLevelTable(): LevelTableEntry[] {
  let prev = 0;
  return LEVEL_BOUNDARIES.map((entry) => {
    const xpFromPrevious = entry.level === 1 ? 0 : entry.cumulativeXP - prev;
    prev = entry.cumulativeXP;
    return {
      level: entry.level,
      cumulativeXP: entry.cumulativeXP,
      xpFromPrevious,
    };
  });
}
