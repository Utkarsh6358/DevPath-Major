import axios from 'axios';

const AI_MICROSERVICE_URL = process.env.AI_MICROSERVICE_URL || 'http://localhost:8000';

export const aiProxy = axios.create({
    baseURL: AI_MICROSERVICE_URL,
    timeout: 180000, // 180 second timeout for LLM generation on local hardware
});

export const checkAIAvailability = async (req, res, next) => {
    try {
        await aiProxy.get('/api/ai/health', { timeout: 3000 });
        req.aiAvailable = true;
    } catch (error) {
        console.warn('AI Microservice unavailable:', error.message);
        req.aiAvailable = false;
    }
    next();
};
