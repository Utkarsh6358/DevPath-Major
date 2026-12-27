import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Send a prompt to Gemini and get back a parsed JSON object.
 * @param {string} systemPrompt - Persona and context for the model
 * @param {string} userPrompt - The actual user/task request
 * @returns {Promise<Object>} Parsed JSON response from Gemini
 */
export const generateContent = async (systemPrompt, userPrompt) => {
    try {
        const model = genAI.getGenerativeModel({
            model: 'gemini-2.0-flash',
            generationConfig: {
                responseMimeType: 'application/json',
            },
            systemInstruction: systemPrompt,
        });

        const result = await model.generateContent(userPrompt);
        const responseText = result.response.text();

        // Parse and validate JSON
        const parsed = JSON.parse(responseText);
        return parsed;
    } catch (error) {
        if (error instanceof SyntaxError) {
            throw new Error(`Gemini returned invalid JSON: ${error.message}`);
        }
        throw new Error(`Gemini API error: ${error.message}`);
    }
};
