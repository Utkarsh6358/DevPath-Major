import Topic from '../models/Topic.js';
import Performance from '../models/Performance.js';

// GET /api/v1/learning/topics
export const getTopics = async (req, res) => {
    try {
        const topics = await Topic.find().sort({ order: 1 });
        res.json(topics);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// GET /api/v1/learning/performance
export const getPerformance = async (req, res) => {
    try {
        let performance = await Performance.findOne({ user: req.user.id })
            .populate('completedTopics');

        if (!performance) {
            performance = await Performance.create({
                user: req.user.id,
                masteryLevel: 0,
                completedTopics: []
            });
        }

        res.json(performance);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// POST /api/v1/learning/topics/:topicId/complete
export const completeTopic = async (req, res) => {
    try {
        const { topicId } = req.params;

        // Verify the topic exists
        const topic = await Topic.findById(topicId);
        if (!topic) {
            return res.status(404).json({ message: 'Topic not found' });
        }

        let performance = await Performance.findOne({ user: req.user.id });
        if (!performance) {
            performance = await Performance.create({
                user: req.user.id,
                masteryLevel: 0,
                completedTopics: []
            });
        }

        // Add topic if not already completed
        if (!performance.completedTopics.includes(topicId)) {
            performance.completedTopics.push(topicId);

            // Recalculate mastery based on completion ratio
            const totalTopics = await Topic.countDocuments();
            if (totalTopics > 0) {
                performance.masteryLevel = Math.round(
                    (performance.completedTopics.length / totalTopics) * 100
                );
            }

            await performance.save();
        }

        const populated = await performance.populate('completedTopics');
        res.json(populated);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// POST /api/v1/learning/seed
export const seedTopics = async (req, res) => {
    try {
        const defaultTopics = [
            { title: 'Variables & Data Types', description: 'Learn about variables, constants, and primitive data types in programming.', content: 'Variables are containers for storing data values. Common data types include integers, floats, strings, and booleans.', order: 1, difficulty: 'beginner' },
            { title: 'Control Flow', description: 'Master if-else statements, loops, and switch cases.', content: 'Control flow statements determine the order in which code executes. This includes conditionals (if/else) and loops (for, while).', order: 2, difficulty: 'beginner' },
            { title: 'Functions & Methods', description: 'Understand how to create reusable blocks of code.', content: 'Functions encapsulate reusable logic. They accept parameters, perform operations, and can return values.', order: 3, difficulty: 'beginner' },
            { title: 'Object-Oriented Programming', description: 'Explore classes, objects, inheritance, and polymorphism.', content: 'OOP organizes code around objects that contain data (properties) and behavior (methods). Key concepts: encapsulation, inheritance, polymorphism, abstraction.', order: 4, difficulty: 'intermediate' },
            { title: 'Data Structures', description: 'Learn arrays, linked lists, stacks, queues, and trees.', content: 'Data structures organize and store data efficiently. Choosing the right structure impacts performance significantly.', order: 5, difficulty: 'intermediate' },
            { title: 'Algorithms', description: 'Study sorting, searching, and graph algorithms.', content: 'Algorithms are step-by-step procedures for solving problems. Understanding Big-O notation helps analyze efficiency.', order: 6, difficulty: 'advanced' }
        ];

        await Topic.deleteMany({});
        const created = await Topic.insertMany(defaultTopics);
        res.status(201).json({ message: `Seeded ${created.length} topics`, topics: created });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
