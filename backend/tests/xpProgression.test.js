import assert from 'assert';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { XP_CONFIG } from '../utils/xpConfig.js';
import {
    calculateLevelFromXP,
    calculateXPRequiredForLevel,
    calculateXPForNextLevel,
    calculateXPProgress,
    getLevelTable
} from '../services/levelService.js';
import {
    getDateDifferenceInDays,
    getTodayDateString,
    recordLogin,
    getUserStreak
} from '../services/streakService.js';
import {
    awardXP,
    processDailyLogin,
    processProblemSolve,
    getUserXPProfile,
    getXPHistory
} from '../services/xpService.js';
import User from '../models/User.js';
import UserProfile from '../models/UserProfile.js';
import XPTransaction from '../models/XPTransaction.js';
import UserStreak from '../models/UserStreak.js';

dotenv.config({ path: new URL('../.env', import.meta.url) });

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/devpath';

async function runTests() {
    console.log('🧪 Starting DevPath XP System Test Suite...\n');

    // ─────────────────────────────────────────────────────────────────────────────
    // 1. Level Calculation & Mathematical Curve Tests
    // ─────────────────────────────────────────────────────────────────────────────
    console.log('▶ Test Group 1: Mathematical Progression Curve');

    assert.strictEqual(calculateLevelFromXP(0), 1, '0 XP should be Level 1');
    assert.strictEqual(calculateLevelFromXP(50), 1, '50 XP should be Level 1');
    assert.strictEqual(calculateLevelFromXP(99), 1, '99 XP should be Level 1');
    assert.strictEqual(calculateLevelFromXP(100), 2, '100 XP should be Level 2');
    assert.strictEqual(calculateLevelFromXP(251), 2, '251 XP should be Level 2');
    assert.strictEqual(calculateLevelFromXP(252), 3, '252 XP should be Level 3');

    const l10XP = calculateXPRequiredForLevel(10);
    assert.strictEqual(calculateLevelFromXP(l10XP), 10, 'Level 10 exact XP matches');

    const l50XP = calculateXPRequiredForLevel(50);
    assert.strictEqual(calculateLevelFromXP(l50XP), 50, 'Level 50 exact XP matches');

    const l100XP = calculateXPRequiredForLevel(100);
    assert.strictEqual(calculateLevelFromXP(l100XP), 100, 'Level 100 exact XP matches Level 100');

    // Capping beyond Level 100
    assert.strictEqual(calculateLevelFromXP(l100XP + 50000), 100, 'XP beyond Level 100 must remain Level 100');
    assert.strictEqual(calculateLevelFromXP(9999999), 100, 'Ultra-high XP must remain Level 100');

    // Progress details test
    const progress = calculateXPProgress(150); // Level 2
    assert.strictEqual(progress.currentLevel, 2, 'Current level is 2');
    assert.strictEqual(progress.currentXP, 150, 'Current XP is 150');
    assert.strictEqual(progress.xpForCurrentLevel, 100, 'XP for current level is 100');
    assert.strictEqual(progress.xpForNextLevel, 252, 'XP for next level is 252');
    assert.strictEqual(progress.xpIntoLevel, 50, 'XP into level is 50');
    assert.strictEqual(progress.xpRemaining, 102, 'XP remaining is 102');
    assert.strictEqual(progress.isMaxLevel, false, 'isMaxLevel is false for L2');

    // Max Level Progress test
    const maxProgress = calculateXPProgress(l100XP + 1000);
    assert.strictEqual(maxProgress.currentLevel, 100);
    assert.strictEqual(maxProgress.isMaxLevel, true);
    assert.strictEqual(maxProgress.xpRemaining, 0);
    assert.strictEqual(maxProgress.percentage, 100);

    // 100-Level Table verification
    const table = getLevelTable();
    assert.strictEqual(table.length, 100, 'Table must contain exactly 100 levels');
    assert.strictEqual(table[0].level, 1, 'First level is 1');
    assert.strictEqual(table[0].cumulativeXP, 0, 'Level 1 requires 0 XP');
    assert.strictEqual(table[99].level, 100, 'Last level is 100');
    assert.strictEqual(table[99].cumulativeXP, l100XP, 'Level 100 cumulative matches');
    console.log('✔ Test Group 1 Passed: Mathematical progression curve validated.\n');

    // ─────────────────────────────────────────────────────────────────────────────
    // 2. Streak Service Date Calculations
    // ─────────────────────────────────────────────────────────────────────────────
    console.log('▶ Test Group 2: Streak Date Logic');
    assert.strictEqual(getDateDifferenceInDays('2026-10-01', '2026-10-02'), 1, 'Consecutive day diff is 1');
    assert.strictEqual(getDateDifferenceInDays('2026-10-01', '2026-10-01'), 0, 'Same day diff is 0');
    assert.strictEqual(getDateDifferenceInDays('2026-10-01', '2026-10-03'), 2, '2-day gap is 2');
    console.log('✔ Test Group 2 Passed: Streak date logic validated.\n');

    // ─────────────────────────────────────────────────────────────────────────────
    // 3. Database Integration & Idempotency Tests (MongoDB)
    // ─────────────────────────────────────────────────────────────────────────────
    console.log('▶ Test Group 3: Database & Anti-Farming Deduplication');
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for integration test.');

    const testEmail = `test_xp_${Date.now()}@devpath.test`;
    const testUser = await User.create({
        name: 'XP Test Cadet',
        email: testEmail,
        password: 'password123'
    });
    const userId = testUser._id;

    // Test 3.1: Daily Login XP & Duplicate Prevention
    console.log('  Testing Daily Login deduplication...');
    const login1 = await processDailyLogin(userId, new Date('2026-10-01T10:00:00Z'));
    assert.strictEqual(login1.awarded, true, 'First login today awards XP');
    assert.strictEqual(login1.xpAwarded, 50, 'First login awards 50 XP');
    assert.strictEqual(login1.currentLevel, 1, '50 XP is Level 1');

    // Second login on same day must be rejected with 0 XP
    const login2 = await processDailyLogin(userId, new Date('2026-10-01T14:00:00Z'));
    assert.strictEqual(login2.awarded, false, 'Second login today awards 0 XP');
    assert.strictEqual(login2.reason, 'ALREADY_LOGGED_IN_TODAY');

    // Next day login must succeed
    const login3 = await processDailyLogin(userId, new Date('2026-10-02T09:00:00Z'));
    assert.strictEqual(login3.awarded, true, 'Next day login awards XP');
    assert.strictEqual(login3.xpAwarded, 50, 'Next day awards 50 XP');
    assert.strictEqual(login3.totalXP, 100, 'Total XP is now 100 (50 + 50)');
    assert.strictEqual(login3.currentLevel, 2, '100 XP reached Level 2!');
    assert.strictEqual(login3.levelUp, true, 'Level up event triggered!');
    assert.strictEqual(login3.levelsGained, 1, '1 level gained');

    // Test 3.2: 7-Day Streak Milestone Bonus
    console.log('  Testing 7-Day Streak bonus award (+500 XP)...');
    // Simulate logins for days 3, 4, 5, 6
    await processDailyLogin(userId, new Date('2026-10-03T09:00:00Z'));
    await processDailyLogin(userId, new Date('2026-10-04T09:00:00Z'));
    await processDailyLogin(userId, new Date('2026-10-05T09:00:00Z'));
    await processDailyLogin(userId, new Date('2026-10-06T09:00:00Z'));

    // Day 7: Should award 50 XP (login) + 500 XP (streak milestone) = 550 XP!
    const day7 = await processDailyLogin(userId, new Date('2026-10-07T09:00:00Z'));
    assert.strictEqual(day7.streak.currentStreak, 7, 'Streak reached 7');
    assert.strictEqual(day7.streak.hitStreakMilestone, true, 'Hit 7-day milestone');
    assert.strictEqual(day7.xpAwarded, 550, 'Day 7 awards 50 + 500 = 550 XP');
    assert.strictEqual(day7.levelUp, true, 'Leveled up with 550 XP boost');
    console.log(`  Day 7 Total XP: ${day7.totalXP}, Level: ${day7.currentLevel}`);

    // Day 8: Should only award regular 50 XP (no duplicate milestone)
    const day8 = await processDailyLogin(userId, new Date('2026-10-08T09:00:00Z'));
    assert.strictEqual(day8.streak.currentStreak, 8, 'Streak reached 8');
    assert.strictEqual(day8.streak.hitStreakMilestone, false, 'Day 8 is not a 7-day milestone');
    assert.strictEqual(day8.xpAwarded, 50, 'Day 8 awards only 50 XP');

    // Test 3.3: Regular Problem Solve Deduplication
    console.log('  Testing Regular Problem deduplication (+50 XP once)...');
    const prob1 = await processProblemSolve(userId, { slug: 'reverse-string', title: 'Reverse String' });
    assert.strictEqual(prob1.awarded, true, 'First solve awards 50 XP');
    assert.strictEqual(prob1.xpAwarded, 50);

    // Second solve of same problem must yield 0 XP
    const prob2 = await processProblemSolve(userId, { slug: 'reverse-string', title: 'Reverse String' });
    assert.strictEqual(prob2.awarded, false, 'Second solve of same problem awards 0 XP');
    assert.strictEqual(prob2.reason, 'ALREADY_CLAIMED');

    // Solving a different problem awards 50 XP
    const prob3 = await processProblemSolve(userId, { slug: 'valid-parentheses', title: 'Valid Parentheses' });
    assert.strictEqual(prob3.awarded, true, 'Different problem awards 50 XP');
    assert.strictEqual(prob3.xpAwarded, 50);

    // Test 3.4: Daily LeetCode Problem Deduplication
    console.log('  Testing Daily LeetCode deduplication (+100 XP once per day)...');
    const dailyDate = new Date('2026-10-08T12:00:00Z');
    const daily1 = await processProblemSolve(userId, {
        slug: 'two-sum',
        title: 'Two Sum',
        isDaily: true,
        date: dailyDate
    });
    assert.strictEqual(daily1.awarded, true, 'First daily solve awards 100 XP');
    assert.strictEqual(daily1.xpAwarded, 100);

    // Repeat solve of today\'s daily problem must yield 0 XP
    const daily2 = await processProblemSolve(userId, {
        slug: 'two-sum',
        title: 'Two Sum',
        isDaily: true,
        date: dailyDate
    });
    assert.strictEqual(daily2.awarded, false, 'Repeat solve of daily problem awards 0 XP');
    assert.strictEqual(daily2.reason, 'ALREADY_CLAIMED');

    // Test 3.5: User XP Profile & History Query
    console.log('  Testing User XP Profile and Audit History...');
    const userProfile = await getUserXPProfile(userId);
    assert(userProfile.level >= 3, 'User level should be >= 3');
    assert(userProfile.totalXP >= 800, 'User total XP should be >= 800');
    assert.strictEqual(userProfile.stats.problemsSolved, 2, '2 regular problems recorded');
    assert.strictEqual(userProfile.stats.dailyLeetCodeSolved, 1, '1 daily problem recorded');
    assert.strictEqual(userProfile.stats.streakMilestonesAchieved, 1, '1 streak milestone recorded');

    const history = await getXPHistory(userId);
    assert(history.transactions.length >= 5, 'History must contain all transactions');
    console.log(`  Recorded ${history.total} audit transactions in history.`);

    // Cleanup test data
    await User.findByIdAndDelete(userId);
    await UserProfile.findOneAndDelete({ user: userId });
    await XPTransaction.deleteMany({ user: userId });
    await UserStreak.findOneAndDelete({ user: userId });

    await mongoose.disconnect();
    console.log('✔ Test Group 3 Passed: Database integration, streak bonuses, and anti-farming verified.\n');

    console.log('🎉 ALL TESTS PASSED! Gamification backend is 100% verified.');
}

runTests().catch((err) => {
    console.error('❌ Test failed:', err);
    process.exit(1);
});
