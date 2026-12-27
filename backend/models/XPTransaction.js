import mongoose from 'mongoose';

const xpTransactionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    amount: {
        type: Number,
        required: true,
        min: 1
    },
    source: {
        type: String,
        enum: ['DAILY_LOGIN', 'STREAK_BONUS', 'REGULAR_PROBLEM', 'DAILY_LEETCODE', 'APTITUDE_SESSION'],
        required: true
    },
    sourceId: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    levelBefore: {
        type: Number,
        default: 1
    },
    levelAfter: {
        type: Number,
        default: 1
    },
    totalXPAfter: {
        type: Number,
        default: 0
    },
    metadata: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    }
}, { timestamps: true });

// CRITICAL ANTI-FARMING UNIQUE INDEX:
// Prevents duplicate rewards for the same user, source, and sourceId
xpTransactionSchema.index({ user: 1, source: 1, sourceId: 1 }, { unique: true });

export default mongoose.model('XPTransaction', xpTransactionSchema);
