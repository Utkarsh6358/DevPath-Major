import mongoose from 'mongoose';

const AptitudeQuestionSchema = new mongoose.Schema({
    questionId: { type: Number, required: true },
    topic: { type: String, required: true },
    difficulty: { type: String, default: 'Medium' },
    question: { type: String, required: true },
    options: [{ type: String, required: true }],
    correctOption: { type: String, required: true },
    correctAnswer: { type: String, required: true },
    explanation: { type: String, default: '' },
    selectedOption: { type: String, default: null },
    isCorrect: { type: Boolean, default: false }
}, { _id: false });

const AptitudeSessionSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: {
        type: String,
        enum: ['quantitative', 'logical', 'verbal'],
        required: true,
        index: true
    },
    mode: {
        type: String,
        enum: ['mixed', 'topic', 'difficulty'],
        default: 'mixed'
    },
    topic: { type: String, default: null },
    difficulty: {
        type: String,
        enum: ['Easy', 'Medium', 'Hard', 'mixed'],
        default: 'mixed'
    },
    totalQuestions: { type: Number, default: 10 },
    questions: [AptitudeQuestionSchema],
    score: { type: Number, default: 0 },
    correctAnswers: { type: Number, default: 0 },
    incorrectAnswers: { type: Number, default: 0 },
    unanswered: { type: Number, default: 10 },
    accuracy: { type: Number, default: 0 },
    xpEarned: { type: Number, default: 0 },
    timeSpentSeconds: { type: Number, default: 0 },
    status: {
        type: String,
        enum: ['in_progress', 'completed', 'abandoned'],
        default: 'in_progress',
        index: true
    },
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date, default: null },
    xpAwarded: { type: Boolean, default: false }
}, { timestamps: true });

// Compound index for user query performance
AptitudeSessionSchema.index({ user: 1, category: 1, status: 1 });
AptitudeSessionSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model('AptitudeSession', AptitudeSessionSchema);
