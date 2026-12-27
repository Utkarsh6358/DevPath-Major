import { GoogleGenerativeAI } from '@google/generative-ai';

const getGenAI = () => new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const CANDIDATE_MODELS = [
    'gemini-3.5-flash-lite',
    'gemini-3.5-flash',
    'gemini-3.8-flash',
];

/**
 * Send a prompt to Gemini and get back a parsed JSON object.
 * Tries modern active candidate models if one experiences a spike or 404.
 * @param {string} systemPrompt - Persona and context for the model
 * @param {string} userPrompt - The actual user/task request
 * @returns {Promise<Object>} Parsed JSON response from Gemini
 */
export const generateContent = async (systemPrompt, userPrompt) => {
    const genAI = getGenAI();
    let lastError = null;

    for (const modelName of CANDIDATE_MODELS) {
        try {
            const model = genAI.getGenerativeModel({
                model: modelName,
                generationConfig: {
                    responseMimeType: 'application/json',
                    temperature: 0.1,
                },
                systemInstruction: systemPrompt || undefined,
            });

            const result = await model.generateContent(userPrompt);
            const responseText = result.response.text();

            if (!responseText) continue;

            // Strip code fences if returned despite responseMimeType
            const cleaned = responseText
                .replace(/^```json\s*/i, '')
                .replace(/^```\s*/i, '')
                .replace(/```\s*$/i, '')
                .trim();

            const parsed = JSON.parse(cleaned);
            return parsed;
        } catch (error) {
            lastError = error;
            console.warn(`[Gemini] Model ${modelName} call failed:`, error.message);
        }
    }

    throw new Error(`Gemini API error across all models: ${lastError?.message || 'Unknown failure'}`);
};
