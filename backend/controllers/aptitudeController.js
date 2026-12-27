import AptitudeSession from '../models/AptitudeSession.js';
import {
    getCategoriesSummary,
    getCategoryTopics,
    sampleSessionQuestions,
    evaluateSessionAnswers
} from '../services/aptitudeService.js';
import { awardXP } from '../services/xpService.js';
import { XP_CONFIG } from '../utils/xpConfig.js';

/**
 * GET /api/v1/aptitude/categories
 * Returns categories with question counts and user-specific performance metrics.
 */
export const getCategories = async (req, res) => {
    try {
        const userId = req.user?._id || req.user?.id;
        const categories = getCategoriesSummary();

        if (!userId) {
            return res.json({ categories });
        }

        // Fetch completed sessions for this user
        const completedSessions = await AptitudeSession.find({
            user: userId,
            status: 'completed'
        }).lean();

        // Calculate per-category user stats
        const categoriesWithStats = categories.map((cat) => {
            const catSessions = completedSessions.filter((s) => s.category === cat.id);
            const totalQuestionsAttempted = catSessions.reduce((sum, s) => sum + (s.correctAnswers + s.incorrectAnswers), 0);
            const totalCorrect = catSessions.reduce((sum, s) => sum + s.correctAnswers, 0);
            const accuracy = totalQuestionsAttempted > 0 ? Math.round((totalCorrect / totalQuestionsAttempted) * 100) : 0;
            const bestScore = catSessions.reduce((max, s) => Math.max(max, s.score || 0), 0);

            return {
                ...cat,
                userStats: {
                    sessionsCount: catSessions.length,
                    questionsAttempted: totalQuestionsAttempted,
                    correctAnswers: totalCorrect,
                    accuracy,
                    bestScore: `${bestScore}/50`,
                    bestScoreNumber: bestScore
                }
            };
        });

        res.json({ categories: categoriesWithStats });
    } catch (error) {
        console.error('Error fetching aptitude categories:', error);
        res.status(500).json({ message: 'Failed to fetch aptitude categories', error: error.message });
    }
};

/**
 * GET /api/v1/aptitude/topics
 * Query: ?category=quantitative|logical|verbal
 */
export const getTopics = async (req, res) => {
    try {
        const categoryKey = (req.query.category || 'quantitative').toLowerCase();
        const data = getCategoryTopics(categoryKey);

        if (!data) {
            return res.status(400).json({ message: `Invalid category: ${categoryKey}` });
        }

        const userId = req.user?._id || req.user?.id;
        if (!userId) {
            return res.json(data);
        }

        // Aggregate topic performance for this user in this category
        const sessions = await AptitudeSession.find({
            user: userId,
            category: categoryKey,
            status: 'completed'
        }).lean();

        const topicUserStats = {};
        for (const s of sessions) {
            for (const q of (s.questions || [])) {
                if (!q.topic) continue;
                if (!topicUserStats[q.topic]) {
                    topicUserStats[q.topic] = { attempted: 0, correct: 0 };
                }
                if (q.selectedOption) {
                    topicUserStats[q.topic].attempted++;
                    if (q.isCorrect) {
                        topicUserStats[q.topic].correct++;
                    }
                }
            }
        }

        const enrichedTopics = data.topics.map((t) => {
            const userStat = topicUserStats[t.topic] || { attempted: 0, correct: 0 };
            const accuracy = userStat.attempted > 0 ? Math.round((userStat.correct / userStat.attempted) * 100) : 0;
            return {
                ...t,
                userAttempted: userStat.attempted,
                userCorrect: userStat.correct,
                userAccuracy: accuracy
            };
        });

        res.json({
            ...data,
            topics: enrichedTopics
        });
    } catch (error) {
        console.error('Error fetching aptitude topics:', error);
        res.status(500).json({ message: 'Failed to fetch aptitude topics', error: error.message });
    }
};

/**
 * POST /api/v1/aptitude/session/start
 * Starts a 10-question practice session.
 */
export const startSession = async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;
        const { category = 'quantitative', mode = 'mixed', topic = null, difficulty = 'mixed' } = req.body || {};

        let sampleResult;
        try {
            sampleResult = sampleSessionQuestions({ category, mode, topic, difficulty });
        } catch (sampleErr) {
            return res.status(400).json({
                message: sampleErr.message,
                code: sampleErr.code || 'SAMPLE_ERROR',
                available: sampleErr.available
            });
        }

        const { serverQuestions, clientQuestions } = sampleResult;

        const session = await AptitudeSession.create({
            user: userId,
            category,
            mode,
            topic,
            difficulty,
            totalQuestions: 10,
            questions: serverQuestions,
            status: 'in_progress',
            startedAt: new Date()
        });

        res.status(201).json({
            sessionId: session._id,
            category: session.category,
            mode: session.mode,
            topic: session.topic,
            difficulty: session.difficulty,
            totalQuestions: 10,
            questions: clientQuestions,
            startedAt: session.startedAt
        });
    } catch (error) {
        console.error('Error starting aptitude session:', error);
        res.status(500).json({ message: 'Failed to start practice session', error: error.message });
    }
};

/**
 * POST /api/v1/aptitude/session/:sessionId/answer
 * Saves a single question answer as the user progresses.
 */
export const saveAnswer = async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;
        const { sessionId } = req.params;
        const { questionId, selectedOption } = req.body || {};

        if (questionId === undefined) {
            return res.status(400).json({ message: 'questionId is required' });
        }

        const session = await AptitudeSession.findOne({ _id: sessionId, user: userId });
        if (!session) {
            return res.status(404).json({ message: 'Session not found' });
        }

        if (session.status === 'completed') {
            return res.status(400).json({ message: 'Cannot modify a completed session' });
        }

        const question = session.questions.find((q) => q.questionId === Number(questionId));
        if (!question) {
            return res.status(404).json({ message: 'Question not found in this session' });
        }

        question.selectedOption = selectedOption ? String(selectedOption).trim() : null;
        await session.save();

        res.json({
            success: true,
            questionId,
            selectedOption: question.selectedOption
        });
    } catch (error) {
        console.error('Error saving aptitude answer:', error);
        res.status(500).json({ message: 'Failed to save answer', error: error.message });
    }
};

/**
 * POST /api/v1/aptitude/session/:sessionId/submit
 * Submits the completed 10-question test, calculates score, awards XP (+5 XP/correct),
 * and returns results with answer explanations.
 */
export const submitSession = async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;
        const { sessionId } = req.params;
        const { answers = [], timeSpentSeconds = 0 } = req.body || {};

        const session = await AptitudeSession.findOne({ _id: sessionId, user: userId });
        if (!session) {
            return res.status(404).json({ message: 'Session not found' });
        }

        // If already completed, return cached result (anti-farming guarantee)
        if (session.status === 'completed') {
            return res.json({
                message: 'Session was already completed',
                sessionId: session._id,
                category: session.category,
                score: session.score,
                maxScore: 50,
                correctAnswers: session.correctAnswers,
                incorrectAnswers: session.incorrectAnswers,
                unanswered: session.unanswered,
                accuracy: session.accuracy,
                xpEarned: session.xpEarned,
                timeSpentSeconds: session.timeSpentSeconds,
                completedAt: session.completedAt,
                questions: session.questions,
                xpResult: { awarded: false, reason: 'ALREADY_CLAIMED', xpAwarded: 0 }
            });
        }

        // Merge any answers submitted in body
        const evaluation = evaluateSessionAnswers(session.questions, answers);

        session.questions = evaluation.evaluatedQuestions;
        session.score = evaluation.score;
        session.correctAnswers = evaluation.correctAnswers;
        session.incorrectAnswers = evaluation.incorrectAnswers;
        session.unanswered = evaluation.unanswered;
        session.accuracy = evaluation.accuracy;
        session.xpEarned = evaluation.xpEarned;
        session.timeSpentSeconds = Number(timeSpentSeconds) || session.timeSpentSeconds || 0;
        session.status = 'completed';
        session.completedAt = new Date();
        session.xpAwarded = true;

        await session.save();

        // Award XP atomically via central XP progression engine
        let xpResult = { awarded: false, xpAwarded: 0 };
        if (evaluation.xpEarned > 0) {
            try {
                xpResult = await awardXP(userId, {
                    amount: evaluation.xpEarned,
                    source: XP_CONFIG.SOURCES.APTITUDE_SESSION,
                    sourceId: `aptitude_session_${session._id}`,
                    description: `Aptitude Practice: ${session.category.toUpperCase()} (${evaluation.correctAnswers}/10 correct)`,
                    metadata: {
                        sessionId: session._id,
                        category: session.category,
                        correctAnswers: evaluation.correctAnswers,
                        totalQuestions: 10,
                        score: evaluation.score,
                        accuracy: evaluation.accuracy
                    }
                });
            } catch (xpErr) {
                console.warn('Failed to award aptitude XP:', xpErr);
            }
        }

        res.json({
            message: 'Practice session submitted successfully',
            sessionId: session._id,
            category: session.category,
            score: session.score,
            maxScore: 50,
            correctAnswers: session.correctAnswers,
            incorrectAnswers: session.incorrectAnswers,
            unanswered: session.unanswered,
            accuracy: session.accuracy,
            xpEarned: evaluation.xpEarned,
            timeSpentSeconds: session.timeSpentSeconds,
            completedAt: session.completedAt,
            questions: session.questions,
            xpResult
        });
    } catch (error) {
        console.error('Error submitting aptitude session:', error);
        res.status(500).json({ message: 'Failed to submit aptitude session', error: error.message });
    }
};

/**
 * GET /api/v1/aptitude/session/:sessionId/review
 * Returns full question-by-question review with explanations.
 */
export const getSessionReview = async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;
        const { sessionId } = req.params;

        const session = await AptitudeSession.findOne({ _id: sessionId, user: userId }).lean();
        if (!session) {
            return res.status(404).json({ message: 'Session not found' });
        }

        if (session.status !== 'completed') {
            return res.status(400).json({ message: 'Session is still in progress. Submit first to view answers and explanations.' });
        }

        res.json({
            sessionId: session._id,
            category: session.category,
            mode: session.mode,
            topic: session.topic,
            difficulty: session.difficulty,
            score: session.score,
            maxScore: 50,
            correctAnswers: session.correctAnswers,
            incorrectAnswers: session.incorrectAnswers,
            unanswered: session.unanswered,
            accuracy: session.accuracy,
            xpEarned: session.xpEarned,
            timeSpentSeconds: session.timeSpentSeconds,
            startedAt: session.startedAt,
            completedAt: session.completedAt,
            questions: session.questions
        });
    } catch (error) {
        console.error('Error fetching session review:', error);
        res.status(500).json({ message: 'Failed to fetch session review', error: error.message });
    }
};

/**
 * GET /api/v1/aptitude/stats
 * Returns overall and category-specific aptitude statistics for the current user.
 */
export const getUserAptitudeStats = async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;

        const sessions = await AptitudeSession.find({
            user: userId,
            status: 'completed'
        }).sort({ completedAt: -1 }).lean();

        const totalSessions = sessions.length;
        const totalCorrect = sessions.reduce((sum, s) => sum + (s.correctAnswers || 0), 0);
        const totalIncorrect = sessions.reduce((sum, s) => sum + (s.incorrectAnswers || 0), 0);
        const totalUnanswered = sessions.reduce((sum, s) => sum + (s.unanswered || 0), 0);
        const totalQuestionsAttempted = totalCorrect + totalIncorrect;
        const overallAccuracy = totalQuestionsAttempted > 0 ? Math.round((totalCorrect / totalQuestionsAttempted) * 100) : 0;
        const totalAptitudeXP = sessions.reduce((sum, s) => sum + (s.xpEarned || 0), 0);
        const bestScore = sessions.reduce((max, s) => Math.max(max, s.score || 0), 0);
        const averageScore = totalSessions > 0 ? Math.round((sessions.reduce((sum, s) => sum + (s.score || 0), 0) / totalSessions) * 10) / 10 : 0;

        // Category metrics
        const categories = ['quantitative', 'logical', 'verbal'];
        const categoryStats = {};

        for (const cat of categories) {
            const catSessions = sessions.filter((s) => s.category === cat);
            const catCorrect = catSessions.reduce((sum, s) => sum + s.correctAnswers, 0);
            const catIncorrect = catSessions.reduce((sum, s) => sum + s.incorrectAnswers, 0);
            const catAttempted = catCorrect + catIncorrect;
            const catAccuracy = catAttempted > 0 ? Math.round((catCorrect / catAttempted) * 100) : 0;
            const catBestScore = catSessions.reduce((max, s) => Math.max(max, s.score || 0), 0);

            categoryStats[cat] = {
                category: cat,
                sessionsCount: catSessions.length,
                questionsAttempted: catAttempted,
                correctAnswers: catCorrect,
                incorrectAnswers: catIncorrect,
                accuracy: catAccuracy,
                bestScore: `${catBestScore}/50`,
                bestScoreNumber: catBestScore,
                xpEarned: catSessions.reduce((sum, s) => sum + (s.xpEarned || 0), 0)
            };
        }

        // Recent 5 practice sessions
        const recentSessions = sessions.slice(0, 5).map((s) => ({
            id: s._id,
            category: s.category,
            mode: s.mode,
            topic: s.topic,
            score: s.score,
            accuracy: s.accuracy,
            xpEarned: s.xpEarned,
            completedAt: s.completedAt
        }));

        res.json({
            totalSessions,
            totalQuestionsAttempted,
            totalCorrect,
            totalIncorrect,
            totalUnanswered,
            overallAccuracy,
            totalAptitudeXP,
            bestScore: `${bestScore}/50`,
            bestScoreNumber: bestScore,
            averageScore: `${averageScore}/50`,
            categoryStats,
            recentSessions
        });
    } catch (error) {
        console.error('Error fetching user aptitude stats:', error);
        res.status(500).json({ message: 'Failed to fetch aptitude statistics', error: error.message });
    }
};
