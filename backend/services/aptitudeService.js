import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Project root is two levels up from backend/services
const PROJECT_ROOT = path.resolve(__dirname, '../../');

const CATEGORY_CONFIG = {
    quantitative: {
        id: 'quantitative',
        title: 'Quantitative Aptitude',
        filename: '100_Quantitative_Aptitude_MCQs.json',
        icon: 'fa-calculator',
        color: '#3b82f6',
        description: 'Arithmetic, algebra, percentages, ratios, permutations, and problem-solving fundamentals.'
    },
    logical: {
        id: 'logical',
        title: 'Logical Reasoning',
        filename: '100_Logical_Reasoning_MCQs.json',
        icon: 'fa-brain',
        color: '#f59e0b',
        description: 'Pattern detection, number series, seating arrangements, syllogisms, and deductive reasoning.'
    },
    verbal: {
        id: 'verbal',
        title: 'Verbal Ability',
        filename: '100_Verbal_Ability_MCQs_with_Explanations.json',
        icon: 'fa-spell-check',
        color: '#10b981',
        description: 'Vocabulary, synonyms, antonyms, idioms, grammar corrections, and reading comprehension.'
    }
};

// In-memory cache for loaded question banks
let questionBanksCache = null;

function loadQuestionBanks() {
    if (questionBanksCache) {
        return questionBanksCache;
    }

    const banks = {};
    for (const [key, cfg] of Object.entries(CATEGORY_CONFIG)) {
        const filePath = path.join(PROJECT_ROOT, cfg.filename);
        if (!fs.existsSync(filePath)) {
            console.error(`Question bank file not found: ${filePath}`);
            banks[key] = { title: cfg.title, topics: [], questions: [] };
            continue;
        }

        try {
            const raw = fs.readFileSync(filePath, 'utf-8');
            const data = JSON.parse(raw);
            const questions = (data.questions || []).map((q, idx) => ({
                id: q.id ?? idx + 1,
                topic: (q.topic || 'General').trim(),
                difficulty: q.difficulty || 'Medium',
                question: q.question,
                options: Array.isArray(q.options) ? q.options : [],
                correctAnswer: String(q.correctAnswer ?? '').trim(),
                correctOption: String(q.correctOption ?? '').trim().toUpperCase(),
                explanation: q.explanation || ''
            }));

            banks[key] = {
                title: data.title || cfg.title,
                description: data.description || cfg.description,
                topics: data.topics || [...new Set(questions.map((q) => q.topic))],
                questions
            };
        } catch (err) {
            console.error(`Failed to parse question bank: ${cfg.filename}`, err);
            banks[key] = { title: cfg.title, topics: [], questions: [] };
        }
    }

    questionBanksCache = banks;
    return banks;
}

function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

/**
 * Returns overview metadata for all categories.
 */
export function getCategoriesSummary() {
    const banks = loadQuestionBanks();
    return Object.entries(CATEGORY_CONFIG).map(([key, cfg]) => {
        const bank = banks[key] || { questions: [], topics: [] };
        return {
            id: key,
            title: cfg.title,
            description: cfg.description,
            icon: cfg.icon,
            color: cfg.color,
            totalQuestions: bank.questions.length,
            topicCount: bank.topics.length,
            topics: bank.topics
        };
    });
}

/**
 * Returns topic breakdown with question counts for a specific category.
 */
export function getCategoryTopics(categoryKey) {
    const banks = loadQuestionBanks();
    const bank = banks[categoryKey];
    if (!bank) {
        return null;
    }

    const topicStats = {};
    for (const q of bank.questions) {
        if (!topicStats[q.topic]) {
            topicStats[q.topic] = {
                topic: q.topic,
                total: 0,
                easy: 0,
                medium: 0,
                hard: 0
            };
        }
        topicStats[q.topic].total++;
        const diff = (q.difficulty || 'medium').toLowerCase();
        if (diff === 'easy') topicStats[q.topic].easy++;
        else if (diff === 'hard') topicStats[q.topic].hard++;
        else topicStats[q.topic].medium++;
    }

    return {
        category: categoryKey,
        title: CATEGORY_CONFIG[categoryKey]?.title || categoryKey,
        totalQuestions: bank.questions.length,
        topics: Object.values(topicStats).sort((a, b) => b.total - a.total)
    };
}

/**
 * Samples exactly 10 questions for a practice session.
 * Returns full questions (for server storage) and sanitized questions (for client).
 */
export function sampleSessionQuestions({ category, mode = 'mixed', topic = null, difficulty = 'mixed' }) {
    const banks = loadQuestionBanks();
    const bank = banks[category];

    if (!bank || !bank.questions.length) {
        throw new Error(`Invalid category: "${category}". Available categories: quantitative, logical, verbal.`);
    }

    let pool = [...bank.questions];

    // Filter by topic if requested
    if (mode === 'topic' && topic) {
        const cleanTopic = topic.trim().toLowerCase();
        pool = pool.filter((q) => q.topic.toLowerCase() === cleanTopic);

        if (pool.length < 10) {
            const err = new Error(
                `Topic "${topic}" has only ${pool.length} question(s) available. Exactly 10 questions are required for a practice session.`
            );
            err.code = 'INSUFFICIENT_TOPIC_QUESTIONS';
            err.available = pool.length;
            throw err;
        }
    }

    // Filter by difficulty if requested
    if (difficulty && difficulty !== 'mixed') {
        const cleanDiff = difficulty.trim().toLowerCase();
        const diffFiltered = pool.filter((q) => (q.difficulty || '').toLowerCase() === cleanDiff);

        // If enough matching questions exist in difficulty, use that pool
        if (diffFiltered.length >= 10) {
            pool = diffFiltered;
        }
    }

    // Shuffle and pick exactly 10 questions
    const shuffled = shuffleArray(pool);
    const selected = shuffled.slice(0, 10);

    if (selected.length < 10) {
        throw new Error(`Not enough questions available to generate a 10-question practice set (found ${selected.length}).`);
    }

    // Prepare questions for session storage
    const serverQuestions = selected.map((q) => {
        const rawExpl = typeof q.explanation === 'string' ? q.explanation.trim() : '';
        const fallbackExpl = `Option ${q.correctOption} (${q.correctAnswer}) is the verified correct answer for this ${q.topic} problem.`;
        return {
            questionId: q.id,
            topic: q.topic,
            difficulty: q.difficulty,
            question: q.question,
            options: q.options,
            correctOption: q.correctOption,
            correctAnswer: q.correctAnswer,
            explanation: rawExpl.length > 0 ? rawExpl : fallbackExpl,
            selectedOption: null,
            isCorrect: false
        };
    });

    // Client questions (strictly sanitized: NO correctAnswer, NO correctOption, NO explanation)
    const clientQuestions = serverQuestions.map((q, idx) => ({
        questionIndex: idx,
        questionId: q.questionId,
        topic: q.topic,
        difficulty: q.difficulty,
        question: q.question,
        options: q.options
    }));

    return {
        serverQuestions,
        clientQuestions
    };
}

/**
 * Evaluates a user's submitted answers against the stored session questions.
 */
export function evaluateSessionAnswers(storedQuestions, userAnswers = []) {
    const answerMap = new Map();
    for (const ans of userAnswers) {
        if (ans.questionId !== undefined) {
            answerMap.set(Number(ans.questionId), String(ans.selectedOption || '').trim());
        }
    }

    let correctCount = 0;
    let incorrectCount = 0;
    let unansweredCount = 0;

    const evaluatedQuestions = storedQuestions.map((q) => {
        const selected = answerMap.has(q.questionId)
            ? answerMap.get(q.questionId)
            : q.selectedOption || null;

        let isCorrect = false;
        if (selected) {
            const cleanSelected = selected.toUpperCase();
            // Check by Option Letter (A, B, C, D)
            if (cleanSelected === q.correctOption) {
                isCorrect = true;
            } else {
                // Check by Option Text
                const optIndex = ['A', 'B', 'C', 'D'].indexOf(q.correctOption);
                if (optIndex >= 0 && q.options[optIndex]) {
                    const expectedText = q.options[optIndex].trim().toLowerCase();
                    if (selected.trim().toLowerCase() === expectedText) {
                        isCorrect = true;
                    }
                }
                if (!isCorrect && q.correctAnswer && selected.trim().toLowerCase() === q.correctAnswer.toLowerCase()) {
                    isCorrect = true;
                }
            }

            if (isCorrect) {
                correctCount++;
            } else {
                incorrectCount++;
            }
        } else {
            unansweredCount++;
        }

        const rawExpl = typeof q.explanation === 'string' ? q.explanation.trim() : '';
        const fallbackExpl = `Option ${q.correctOption} (${q.correctAnswer}) is the correct answer for this ${q.topic} question.`;

        return {
            ...q,
            explanation: rawExpl.length > 0 ? rawExpl : fallbackExpl,
            selectedOption: selected,
            isCorrect
        };
    });

    const score = correctCount * 5; // 5 points per correct, 0 for wrong/unanswered
    const maxScore = 50;
    const accuracy = Math.round((correctCount / 10) * 100);
    const xpEarned = correctCount * 5; // 5 XP per correct answer

    return {
        evaluatedQuestions,
        correctAnswers: correctCount,
        incorrectAnswers: incorrectCount,
        unanswered: unansweredCount,
        score,
        maxScore,
        accuracy,
        xpEarned
    };
}
