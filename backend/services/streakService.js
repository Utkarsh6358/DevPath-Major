import UserStreak from '../models/UserStreak.js';

export function getTodayDateString(date = new Date()) {
    const d = new Date(date);
    const year = d.getUTCFullYear();
    const month = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

export function getDateDifferenceInDays(earlierDateStr, laterDateStr) {
    if (!earlierDateStr || !laterDateStr) return 0;
    const d1 = Date.parse(`${earlierDateStr}T00:00:00Z`);
    const d2 = Date.parse(`${laterDateStr}T00:00:00Z`);
    return Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
}

/**
 * Records a user login and computes streaks and 7-day milestone eligibility.
 */
export async function recordLogin(userId, date = new Date()) {
    const today = getTodayDateString(date);

    let userStreak = await UserStreak.findOne({ user: userId });
    if (!userStreak) {
        userStreak = new UserStreak({
            user: userId,
            currentStreak: 0,
            longestStreak: 0,
            lastLoginDate: null,
            claimedMilestones: [],
            totalLogins: 0
        });
    }

    // Already logged in today
    if (userStreak.lastLoginDate === today) {
        return {
            isNewDay: false,
            currentStreak: userStreak.currentStreak,
            longestStreak: userStreak.longestStreak,
            hitStreakMilestone: false,
            milestoneCount: 0,
            lastLoginDate: today
        };
    }

    let isNewDay = true;
    let hitStreakMilestone = false;
    let milestoneCount = 0;

    if (!userStreak.lastLoginDate) {
        // First login ever
        userStreak.currentStreak = 1;
        userStreak.longestStreak = 1;
        userStreak.totalLogins = 1;
    } else {
        const diffDays = getDateDifferenceInDays(userStreak.lastLoginDate, today);

        if (diffDays === 1) {
            // Consecutive day
            userStreak.currentStreak += 1;
            userStreak.longestStreak = Math.max(userStreak.longestStreak, userStreak.currentStreak);
        } else if (diffDays > 1) {
            // Missed one or more days: streak reset
            userStreak.currentStreak = 1;
            // Clear milestone claims for the reset streak cycle
            userStreak.claimedMilestones = [];
        } else {
            // Date was in the past or edge case
            return {
                isNewDay: false,
                currentStreak: userStreak.currentStreak,
                longestStreak: userStreak.longestStreak,
                hitStreakMilestone: false,
                milestoneCount: 0,
                lastLoginDate: userStreak.lastLoginDate
            };
        }
        userStreak.totalLogins += 1;
    }

    userStreak.lastLoginDate = today;

    // Check 7-day streak milestone: 7, 14, 21, 28, ...
    if (userStreak.currentStreak >= 7 && userStreak.currentStreak % 7 === 0) {
        if (!userStreak.claimedMilestones.includes(userStreak.currentStreak)) {
            hitStreakMilestone = true;
            milestoneCount = userStreak.currentStreak;
            userStreak.claimedMilestones.push(userStreak.currentStreak);
        }
    }

    await userStreak.save();

    return {
        isNewDay: true,
        currentStreak: userStreak.currentStreak,
        longestStreak: userStreak.longestStreak,
        hitStreakMilestone,
        milestoneCount,
        lastLoginDate: today
    };
}

export async function getUserStreak(userId) {
    const userStreak = await UserStreak.findOne({ user: userId });
    if (!userStreak) {
        return {
            currentStreak: 0,
            longestStreak: 0,
            lastLoginDate: null,
            totalLogins: 0,
            claimedMilestones: []
        };
    }
    return {
        currentStreak: userStreak.currentStreak,
        longestStreak: userStreak.longestStreak,
        lastLoginDate: userStreak.lastLoginDate,
        totalLogins: userStreak.totalLogins,
        claimedMilestones: userStreak.claimedMilestones
    };
}
