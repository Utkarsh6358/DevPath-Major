import mongoose from 'mongoose';

const roadmapProblemSchema = new mongoose.Schema({
    id: { type: String, required: true },
    title: { type: String, required: true },
    slug: { type: String, required: true },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Easy' },
    topic: { type: String, default: 'Core practice' },
    solved: { type: Boolean, default: false },
    leetcodeId: { type: Number },
    leetcodeUrl: { type: String },
}, { _id: false });

const roadmapWeekSchema = new mongoose.Schema({
    week: { type: Number, required: true, min: 1, max: 6 },
    title: { type: String, required: true },
    focus: { type: String, default: '' },
    problems: { type: [roadmapProblemSchema], default: [] },
}, { _id: false });

const userRoadmapSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true,
    },
    interestArea: {
        type: String,
        default: 'frontend',
    },
    roleTarget: {
        type: String,
        default: 'junior frontend role',
    },
    weeks: { type: [roadmapWeekSchema], default: [] },
    streak: { type: Number, default: 0 },
    bestStreak: { type: Number, default: 0 },
    solvedCount: { type: Number, default: 0 },
    lastSolvedAt: { type: Date },
    suggestions: { type: [String], default: [] },
    topicDistribution: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { timestamps: true });

export default mongoose.model('UserRoadmap', userRoadmapSchema);
