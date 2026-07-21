import mongoose from 'mongoose';

const performanceSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    masteryLevel: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    completedTopics: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Topic'
    }]
}, { timestamps: true });

export default mongoose.model('Performance', performanceSchema);
