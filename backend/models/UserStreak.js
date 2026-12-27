import mongoose from 'mongoose';

const userStreakSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true,
        index: true
    },
    currentStreak: {
        type: Number,
        default: 0
    },
    longestStreak: {
        type: Number,
        default: 0
    },
    lastLoginDate: {
        type: String, // Format: YYYY-MM-DD
        default: null
    },
    claimedMilestones: {
        type: [Number], // e.g. [7, 14, 21, 28]
        default: []
    },
    totalLogins: {
        type: Number,
        default: 0
    }
}, { timestamps: true });

export default mongoose.model('UserStreak', userStreakSchema);
