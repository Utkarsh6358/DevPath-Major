import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import UserRoadmap from '../models/UserRoadmap.js';
import UserProfile from '../models/UserProfile.js';

// Load the role-based roadmap JSON
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const require = createRequire(import.meta.url);
const roadmapData = require(join(__dirname, '../data/devpath_leetcode_role_based_roadmap.json'));

// ─── Role normalization ───────────────────────────────────────────────────────

const ROLE_KEY_MAP = {
    frontend: 'frontend',
    backend: 'backend',
    fullstack: 'fullstack',
    cybersecurity: 'cybersecurity',
    networks: 'networks',
    aiml: 'aiml',
    datascience: 'datascience',
    devops: 'devops',
    competitive: 'competitive',
    gaming: 'gaming',
};

// Maps internal key → JSON role name used in devpath_leetcode_role_based_roadmap.json
const ROLE_JSON_NAME_MAP = {
    frontend: 'Frontend Development',
    backend: 'Backend Development',
    fullstack: 'Full Stack',
    cybersecurity: 'Cyber Security',
    networks: 'Computer Networks',
    aiml: 'AI/ML',
    datascience: 'Data Science',
    devops: 'DevOps',
    competitive: 'Competitive Programming',
    gaming: 'Just Gaming/Fun',
};

// Maps internal key → display role target string
const ROLE_TARGET_MAP = {
    frontend: 'junior frontend role',
    backend: 'junior backend role',
    fullstack: 'junior full-stack role',
    cybersecurity: 'security internship',
    networks: 'network-focused software role',
    aiml: 'AI/ML internship',
    datascience: 'data analyst or data science internship',
    devops: 'cloud or DevOps internship',
    competitive: 'algorithm-heavy internship interview',
    gaming: 'confident hobby-to-career learner',
};

const normalizeRole = (value = 'frontend') => ROLE_KEY_MAP[value] || 'frontend';

const slugify = (value = '') =>
    value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || 'roadmap-problem';

// ─── Build roadmap from JSON data ─────────────────────────────────────────────

const buildRoleFromJson = (interestArea = 'frontend') => {
    const roleKey = normalizeRole(interestArea);
    const jsonRoleName = ROLE_JSON_NAME_MAP[roleKey];
    const roleRoadmap = roadmapData.role_roadmaps?.[jsonRoleName];
    const topicsData = roadmapData.topics || {};

    if (!roleRoadmap) {
        // Fallback to legacy blueprint if JSON doesn't have this role
        return buildLegacyRoleBlueprint(interestArea);
    }

    return roleRoadmap.weekly_focus.map((weekFocus) => {
        const weekProblems = [];
        const seenIds = new Set();

        weekFocus.topics.forEach((topicName) => {
            const topicData = topicsData[topicName];
            if (!topicData) return;

            // Check role relevance (5 = high, 2 = moderate, skip low relevance)
            const relevance = topicData.role_relevance?.[jsonRoleName] ?? 0;
            if (relevance < 2) return;

            (topicData.questions || []).forEach((q) => {
                if (seenIds.has(q.leetcode_id)) return;
                seenIds.add(q.leetcode_id);

                weekProblems.push({
                    id: String(q.leetcode_id),
                    title: q.title,
                    slug: slugify(q.title),
                    difficulty: q.difficulty,
                    topic: topicName,
                    leetcodeId: q.leetcode_id,
                    leetcodeUrl: `https://leetcode.com/problems/${slugify(q.title)}/`,
                    solved: false,
                });
            });
        });

        // Sort: high-relevance topics first, then by difficulty (Easy → Medium → Hard)
        const diffOrder = { Easy: 0, Medium: 1, Hard: 2 };
        weekProblems.sort((a, b) => (diffOrder[a.difficulty] ?? 1) - (diffOrder[b.difficulty] ?? 1));

        const weekTopics = weekFocus.topics.join(' · ');
        return {
            week: weekFocus.week,
            title: `Week ${weekFocus.week}: ${weekFocus.topics[0]}`,
            focus: weekTopics,
            problems: weekProblems.slice(0, 6), // cap at 6 per week
        };
    });
};

// ─── Legacy fallback blueprint (kept for safety) ──────────────────────────────

const DIFFICULTY_SEQUENCE = ['Easy', 'Medium', 'Easy', 'Medium', 'Hard', 'Easy'];

const buildLegacyRoleBlueprint = (interestArea = 'frontend') => {
    const roleMap = {
        frontend: {
            roleTarget: 'junior frontend role',
            weeks: [
                { title: 'HTML and CSS foundations', focus: 'Layout and semantics', topics: ['Semantic HTML', 'Flexbox', 'Grid Layout', 'Responsive design', 'Forms', 'Accessibility'] },
                { title: 'JavaScript depth', focus: 'Logic and DOM control', topics: ['Closures', 'Async patterns', 'Event bubbling', 'DOM traversal', 'Arrays', 'Objects'] },
                { title: 'TypeScript and UI state', focus: 'Typed interfaces', topics: ['Types', 'Generics', 'State transitions', 'Component props', 'Data modeling', 'Error handling'] },
                { title: 'React patterns', focus: 'Component architecture', topics: ['Hooks', 'Lists', 'Forms', 'Context', 'Memoization', 'Routing'] },
                { title: 'API integrations', focus: 'Frontend data flow', topics: ['Fetch patterns', 'Loading states', 'Caching', 'Error boundaries', 'Auth flow', 'Real-time updates'] },
                { title: 'Performance and polish', focus: 'Ship-ready frontend quality', topics: ['Accessibility audits', 'Debouncing', 'Bundle tuning', 'Animations', 'Code splitting', 'Deployment checks'] },
            ],
        },
        default: {
            roleTarget: 'junior developer role',
            weeks: [
                { title: 'Core fundamentals', focus: 'Build a stable base', topics: ['Problem solving', 'Patterns', 'Structuring code', 'Testing', 'Refactoring', 'Feedback loops'] },
                { title: 'Product building', focus: 'Ship user-facing work', topics: ['Components', 'User flow', 'API usage', 'Validation', 'UI polish', 'Debugging'] },
                { title: 'Data and systems', focus: 'Think in workflows', topics: ['State management', 'Data modeling', 'Persistence', 'Integrations', 'Monitoring', 'Reliability'] },
                { title: 'Advanced engineering', focus: 'Quality and depth', topics: ['Architecture', 'Optimization', 'Scaling', 'Design decisions', 'Security', 'Documentation'] },
                { title: 'Portfolio projects', focus: 'Demonstrate impact', topics: ['Case study', 'Polished demo', 'Metrics', 'Readability', 'Iteration', 'Deployment'] },
                { title: 'Interview prep', focus: 'Communication and confidence', topics: ['Explaining trade-offs', 'System design', 'Behavioral stories', 'Mock interviews', 'Project review', 'Reflection'] },
            ],
        },
    };

    const template = roleMap[normalizeRole(interestArea)] || roleMap.default;

    return template.weeks.map((week, weekIndex) => ({
        week: weekIndex + 1,
        title: week.title,
        focus: week.focus,
        problems: week.topics.map((topic, problemIndex) => ({
            id: `${weekIndex + 1}-${problemIndex + 1}`,
            title: `${topic} practice`,
            slug: slugify(`${week.title}-${topic}-${weekIndex + 1}-${problemIndex + 1}`),
            difficulty: DIFFICULTY_SEQUENCE[(weekIndex + problemIndex) % DIFFICULTY_SEQUENCE.length],
            topic,
            leetcodeId: null,
            leetcodeUrl: null,
            solved: false,
        })),
    }));
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const buildSuggestions = (weeks = []) => {
    const weakTopics = [];
    weeks.forEach((week) => {
        (week.problems || []).forEach((problem) => {
            if (!problem.solved) weakTopics.push(problem.topic);
        });
    });
    const unique = [...new Set(weakTopics)].slice(0, 5);
    return unique.length
        ? unique.map((topic) => `Prioritize ${topic.toLowerCase()} with a focused 45-minute drill.`)
        : ['Continue with your current streak and revisit the next week\'s core challenge set.'];
};

const calculateMetrics = (roadmap) => {
    const totalProblems = (roadmap.weeks || []).reduce((total, week) => total + (week.problems || []).length, 0);
    const solvedProblems = (roadmap.weeks || []).reduce(
        (total, week) => total + (week.problems || []).filter((p) => p.solved).length,
        0,
    );
    const topicDistribution = {};
    (roadmap.weeks || []).forEach((week) => {
        (week.problems || []).forEach((problem) => {
            if (!problem.topic) return;
            topicDistribution[problem.topic] = (topicDistribution[problem.topic] || 0) + (problem.solved ? 1 : 0);
        });
    });
    return { totalProblems, solvedProblems, completionPercent: totalProblems ? Math.round((solvedProblems / totalProblems) * 100) : 0, topicDistribution };
};

const serializeRoadmap = (roadmap) => {
    const metrics = calculateMetrics(roadmap);
    return {
        _id: roadmap._id,
        interestArea: roadmap.interestArea,
        roleTarget: roadmap.roleTarget,
        streak: roadmap.streak || 0,
        bestStreak: roadmap.bestStreak || 0,
        solvedCount: roadmap.solvedCount || metrics.solvedProblems,
        totalProblems: metrics.totalProblems,
        completionPercent: metrics.completionPercent,
        lastSolvedAt: roadmap.lastSolvedAt,
        suggestions: roadmap.suggestions?.length ? roadmap.suggestions : buildSuggestions(roadmap.weeks || []),
        topicDistribution: roadmap.topicDistribution || metrics.topicDistribution,
        weeks: (roadmap.weeks || []).map((week) => ({
            week: week.week,
            title: week.title,
            focus: week.focus,
            problems: (week.problems || []).map((problem) => ({
                id: problem.id,
                title: problem.title,
                slug: problem.slug,
                difficulty: problem.difficulty,
                topic: problem.topic,
                solved: Boolean(problem.solved),
                leetcodeId: problem.leetcodeId ?? null,
                leetcodeUrl: problem.leetcodeUrl ?? null,
            })),
        })),
    };
};

// ─── Get or create roadmap, always using the user's actual interest area ──────

const getOrCreateRoadmap = async (userId, interestArea = 'frontend', roleTarget) => {
    const roleKey = normalizeRole(interestArea);
    const resolvedRoleTarget = roleTarget || ROLE_TARGET_MAP[roleKey] || 'junior developer role';
    let roadmap = await UserRoadmap.findOne({ user: userId });

    if (!roadmap) {
        const weeks = buildRoleFromJson(interestArea);
        roadmap = await UserRoadmap.create({
            user: userId,
            interestArea: roleKey,
            roleTarget: resolvedRoleTarget,
            weeks,
            suggestions: buildSuggestions(weeks),
            topicDistribution: {},
        });
        return roadmap;
    }

    // Rebuild if role changed or weeks are empty — but preserve solved state
    if (!roadmap.weeks || roadmap.weeks.length === 0 || roadmap.interestArea !== roleKey) {
        // Collect solved problem IDs before rebuilding so we can re-apply them
        const solvedIds = new Set(
            (roadmap.weeks || []).flatMap((w) => (w.problems || []).filter((p) => p.solved).map((p) => p.id)),
        );

        roadmap.interestArea = roleKey;
        roadmap.roleTarget = resolvedRoleTarget;
        roadmap.weeks = buildRoleFromJson(interestArea);

        // Re-apply solved state where problem IDs still match
        roadmap.weeks.forEach((w) => {
            (w.problems || []).forEach((p) => {
                if (solvedIds.has(p.id)) p.solved = true;
            });
        });

        roadmap.suggestions = buildSuggestions(roadmap.weeks);
        roadmap.topicDistribution = {};
        roadmap.solvedCount = roadmap.weeks.reduce(
            (total, w) => total + (w.problems || []).filter((p) => p.solved).length,
            0,
        );
        await roadmap.save();
    }

    return roadmap;
};

// ─── Resolve user's interest area from their profile ─────────────────────────

const getUserInterestArea = async (userId) => {
    try {
        const profile = await UserProfile.findOne({ user: userId }).select('preferences.interestArea').lean();
        return profile?.preferences?.interestArea || 'frontend';
    } catch {
        return 'frontend';
    }
};

// ─── Route handlers ───────────────────────────────────────────────────────────

export const initializeRoadmap = async (req, res) => {
    try {
        const userId = req.user.id;
        const interestArea = normalizeRole(req.body?.interestArea || req.body?.role || 'frontend');
        const roleTarget = req.body?.roleTarget || ROLE_TARGET_MAP[interestArea] || 'junior developer role';
        const roadmap = await getOrCreateRoadmap(userId, interestArea, roleTarget);
        res.json(serializeRoadmap(roadmap));
    } catch (error) {
        res.status(500).json({ message: 'Roadmap initialization failed', error: error.message });
    }
};

export const getRoadmap = async (req, res) => {
    try {
        const userId = req.user.id;
        const interestArea = await getUserInterestArea(userId);
        const roadmap = await getOrCreateRoadmap(userId, interestArea);
        res.json(serializeRoadmap(roadmap));
    } catch (error) {
        res.status(500).json({ message: 'Failed to load roadmap', error: error.message });
    }
};

export const getRoadmapSuggestions = async (req, res) => {
    try {
        const userId = req.user.id;
        const interestArea = await getUserInterestArea(userId);
        const roadmap = await getOrCreateRoadmap(userId, interestArea);
        const suggestions = buildSuggestions(roadmap.weeks || []);
        res.json({ suggestions });
    } catch (error) {
        res.status(500).json({ message: 'Failed to get roadmap suggestions', error: error.message });
    }
};

export const updateRoadmapProblem = async (req, res) => {
    try {
        const userId = req.user.id;
        const { week, problemId, solved } = req.body || {};

        if (!week || !problemId) {
            return res.status(400).json({ message: 'Week and problem ID are required.' });
        }

        const interestArea = await getUserInterestArea(userId);
        const roadmap = await getOrCreateRoadmap(userId, interestArea);
        const targetWeek = (roadmap.weeks || []).find((entry) => entry.week === Number(week));

        if (!targetWeek) {
            return res.status(404).json({ message: 'Roadmap week not found.' });
        }

        const targetProblem = (targetWeek.problems || []).find(
            (problem) => problem.id === String(problemId) || problem.slug === String(problemId),
        );
        if (!targetProblem) {
            return res.status(404).json({ message: 'Roadmap problem not found.' });
        }

        targetProblem.solved = Boolean(solved);

        const solvedCount = (roadmap.weeks || []).reduce(
            (total, weekEntry) => total + (weekEntry.problems || []).filter((problem) => problem.solved).length,
            0,
        );
        roadmap.solvedCount = solvedCount;

        if (Boolean(solved)) {
            roadmap.streak = (roadmap.streak || 0) + 1;
            roadmap.bestStreak = Math.max(roadmap.bestStreak || 0, roadmap.streak);
            roadmap.lastSolvedAt = new Date();
        }

        roadmap.suggestions = buildSuggestions(roadmap.weeks || []);
        roadmap.topicDistribution = {};
        (roadmap.weeks || []).forEach((weekEntry) => {
            (weekEntry.problems || []).forEach((problem) => {
                if (!problem.topic) return;
                roadmap.topicDistribution[problem.topic] =
                    (roadmap.topicDistribution[problem.topic] || 0) + (problem.solved ? 1 : 0);
            });
        });

        await roadmap.save();
        res.json(serializeRoadmap(roadmap));
    } catch (error) {
        res.status(500).json({ message: 'Failed to update roadmap progress', error: error.message });
    }
};
