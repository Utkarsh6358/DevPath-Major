import mongoose from 'mongoose';

const resumeInsightsSchema = new mongoose.Schema({
    fileName: String,
    uploadedAt: Date,
    skills: { type: [String], default: [] },
    technologies: { type: [String], default: [] },
    technical_skills: { type: [String], default: [] },
    soft_skills: { type: [String], default: [] },
    frameworks: { type: [String], default: [] },
    languages: { type: [String], default: [] },
    experience: { type: [String], default: [] },
    experience_level: { type: String, default: "junior" },
    projects: { type: [mongoose.Schema.Types.Mixed], default: [] },
    weakAreas: { type: [String], default: [] },
    summary: {
        type: String,
        default: 'Upload a resume to unlock a sharper skill profile.'
    },
    confidence: { type: Number, default: 0, min: 0, max: 100 },
    resume_score: { type: Number, default: 0, min: 0, max: 100 },
    industry_readiness_score: { type: Number, default: 0, min: 0, max: 100 },
    recommended_roles: { type: [String], default: [] },
    skill_gaps: { type: [mongoose.Schema.Types.Mixed], default: [] },
    learning_roadmap: { type: [String], default: [] },
    suggested_projects: { type: [String], default: [] },
    career_recommendations: { type: [String], default: [] }
}, { _id: false });

const gameAttemptSchema = new mongoose.Schema({
    slug: String,
    title: String,
    difficulty: String,
    accuracy: { type: Number, min: 0, max: 100 },
    durationSeconds: Number,
    completed: Boolean,
    createdAt: { type: Date, default: Date.now }
}, { _id: true });

const achievementSchema = new mongoose.Schema({
    id: String,
    title: String,
    detail: String,
    unlocked: { type: Boolean, default: false }
}, { _id: false });

const userProfileSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    onboardingComplete: { type: Boolean, default: false },
    preferences: {
        interestArea: { type: String, default: 'frontend' },
        experienceLevel: { type: String, default: 'beginner' },
        weeklyHours: { type: Number, default: 6 },
        dreamCompanies: { type: [String], default: ['Google', 'Microsoft', 'OpenAI'] },
        goal: {
            type: String,
            default: 'Build consistent coding practice and become job-ready with portfolio-grade projects.'
        }
    },
    resumeInsights: {
        type: resumeInsightsSchema,
        default: () => ({})
    },
    lastAiAnalysis: { type: Date },
    embeddingId: { type: String },
    analytics: {
        currentScore: { type: Number, default: 0 },
        highScore: { type: Number, default: 0 },
        xp: { type: Number, default: 0 },
        streak: { type: Number, default: 0 },
        rank: { type: String, default: 'Unranked' },
        accuracy: { type: Number, default: 0 },
        averageSpeedSeconds: { type: Number, default: 0 },
        solvedCount: { type: Number, default: 0 },
        attempts: { type: [gameAttemptSchema], default: [] },
        growth: {
            type: [{ label: String, value: Number }],
            default: [
                { label: 'Run 1', value: 0 },
                { label: 'Run 2', value: 0 },
                { label: 'Run 3', value: 0 },
                { label: 'Run 4', value: 0 }
            ]
        },
        achievements: {
            type: [achievementSchema],
            default: [
                { id: 'first-run', title: 'First Run', detail: 'Run a test inside DSA Blocks.', unlocked: false },
                { id: 'perfect-order', title: 'Perfect Order', detail: 'Solve a block puzzle with 100% accuracy.', unlocked: false },
                { id: 'speed-builder', title: 'Speed Builder', detail: 'Finish a challenge in under 90 seconds.', unlocked: false },
                { id: 'streak-3', title: 'Three Day Spark', detail: 'Build a streak of 3 solved sessions.', unlocked: false }
            ]
        }
    }
}, { timestamps: true });

export default mongoose.model('UserProfile', userProfileSchema);
