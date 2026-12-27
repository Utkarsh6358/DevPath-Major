import Performance from '../models/Performance.js';
import Topic from '../models/Topic.js';
import { generateContent } from '../services/geminiService.js';

// ─────────────────────────────────────────────
// AI-01: Career Roadmap Generation
// POST /api/v1/ai/roadmap
// Body: { targetRole, prepTimeWeeks }
// ─────────────────────────────────────────────
export const generateRoadmap = async (req, res) => {
    try {
        const { targetRole, prepTimeWeeks } = req.body;

        if (!targetRole || !prepTimeWeeks) {
            return res.status(400).json({ message: 'targetRole and prepTimeWeeks are required' });
        }

        // Fetch user context from DB
        const performance = await Performance.findOne({ user: req.user.id })
            .populate('completedTopics');

        const masteryLevel = performance?.masteryLevel ?? 0;
        const completedTopics = performance?.completedTopics?.map(t => t.title) ?? [];

        const systemPrompt = `You are an expert career mentor specializing in software development careers.
Your role is to create personalized, realistic learning roadmaps based on a developer's current skills and target role.
Always respond with valid JSON matching the requested schema exactly. No extra text, only JSON.`;

        const userPrompt = `Create a week-by-week learning roadmap for the following developer profile:

Target Role: ${targetRole}
Preparation Time: ${prepTimeWeeks} weeks
Current Mastery Level: ${masteryLevel}%
Completed Topics: ${completedTopics.length > 0 ? completedTopics.join(', ') : 'None yet'}

Return a JSON object with this exact schema:
{
  "role": "${targetRole}",
  "totalWeeks": ${prepTimeWeeks},
  "weeks": [
    {
      "week": 1,
      "focus": "Main focus area for this week",
      "topics": ["topic1", "topic2", "topic3"],
      "milestones": "Key milestone to achieve by end of week"
    }
  ]
}

Generate exactly ${prepTimeWeeks} week entries. Make it progressive and realistic.`;

        const roadmap = await generateContent(systemPrompt, userPrompt);
        res.json(roadmap);
    } catch (error) {
        res.status(500).json({ message: 'AI generation failed', error: error.message });
    }
};

// ─────────────────────────────────────────────
// AI-02: Personalized Problem Recommendations
// GET /api/v1/ai/recommendations
// ─────────────────────────────────────────────
export const getRecommendations = async (req, res) => {
    try {
        const performance = await Performance.findOne({ user: req.user.id })
            .populate('completedTopics');

        const masteryLevel = performance?.masteryLevel ?? 0;
        const completedTopics = performance?.completedTopics?.map(t => t.title) ?? [];
        const allTopics = await Topic.find().sort({ order: 1 });
        const allTopicTitles = allTopics.map(t => t.title);
        const incompleteTopics = allTopicTitles.filter(t => !completedTopics.includes(t));

        const systemPrompt = `You are an expert coding mentor who identifies skill gaps and recommends targeted practice problems.
Always respond with valid JSON matching the requested schema exactly. No extra text, only JSON.`;

        const userPrompt = `Analyze this developer's skill profile and provide recommendations:

Overall Mastery Level: ${masteryLevel}%
Completed Topics: ${completedTopics.length > 0 ? completedTopics.join(', ') : 'None'}
Topics Not Yet Studied: ${incompleteTopics.length > 0 ? incompleteTopics.join(', ') : 'All completed'}

Return a JSON object with this exact schema:
{
  "gaps": [
    { "skill": "skill name", "level": "beginner|intermediate|advanced" }
  ],
  "recommendations": [
    {
      "title": "Problem title",
      "difficulty": "Easy|Medium|Hard",
      "reason": "Why this problem addresses the skill gap"
    }
  ]
}

Identify 3-5 skill gaps and provide 5-7 problem recommendations targeting those gaps.`;

        const recommendations = await generateContent(systemPrompt, userPrompt);
        res.json(recommendations);
    } catch (error) {
        res.status(500).json({ message: 'AI generation failed', error: error.message });
    }
};

// ─────────────────────────────────────────────
// AI-03 + AI-04: Job Matching & Role Recommendations
// GET /api/v1/ai/job-matches
// ─────────────────────────────────────────────
export const getJobMatches = async (req, res) => {
    try {
        const performance = await Performance.findOne({ user: req.user.id })
            .populate('completedTopics');

        const masteryLevel = performance?.masteryLevel ?? 0;
        const completedTopics = performance?.completedTopics?.map(t => t.title) ?? [];

        const systemPrompt = `You are an expert tech recruiter and career counselor who evaluates developer readiness for different software roles.
Always respond with valid JSON matching the requested schema exactly. No extra text, only JSON.`;

        const userPrompt = `Analyze this developer's profile and match them to suitable software engineering roles:

Overall Mastery Level: ${masteryLevel}%
Demonstrated Skills (completed topics): ${completedTopics.length > 0 ? completedTopics.join(', ') : 'None yet'}

Evaluate readiness for these roles: Android Developer, Frontend Developer, Backend Developer, Full Stack Developer, DevOps Engineer, Data Engineer, Mobile Developer, Software Engineer (General)

Return a JSON object with this exact schema:
{
  "matches": [
    {
      "role": "Role title",
      "readiness": 75,
      "missingSkills": ["skill1", "skill2"],
      "recommendation": "Short personalized recommendation for pursuing this role"
    }
  ]
}

Sort matches by readiness (highest first). Include all 8 roles.`;

        const jobMatches = await generateContent(systemPrompt, userPrompt);
        res.json(jobMatches);
    } catch (error) {
        res.status(500).json({ message: 'AI generation failed', error: error.message });
    }
};
