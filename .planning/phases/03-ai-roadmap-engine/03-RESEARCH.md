# Phase 3: AI Roadmap Engine — Research

## Goal
Integrate Google Gemini API into the Node.js backend as a secure proxy, and build prompt-engineering pipelines for three distinct AI features: Career Roadmap Generation, Skill-Gap Problem Recommendations, and Job-Role Matching.

## Architecture Decision: Backend-Proxied LLM

The Android client will **never** call Gemini directly. All LLM calls go through the Node backend:
```
Android → POST /api/v1/ai/<feature> → Node.js → Gemini API → Structured JSON → Android
```

**Rationale:**
1. **Security**: API keys stay server-side. No risk of key extraction from APK.
2. **Orchestration**: Backend can augment prompts with user data from MongoDB (performance, completed topics) before sending to Gemini.
3. **Rate limiting**: Backend controls usage, preventing abuse.
4. **Response normalization**: Backend parses LLM output, validates JSON structure, and returns clean typed responses to the client.

## Gemini Integration Details

- **SDK**: `@google/generative-ai` npm package (official Google AI SDK for Node.js)
- **Model**: `gemini-2.0-flash` — fast, capable, cost-efficient for structured output
- **Response format**: All prompts will instruct Gemini to return **valid JSON** matching a defined schema. Backend will parse and validate before forwarding to Android.
- **Env variable**: `GEMINI_API_KEY` in `.env`

## Feature Breakdown

### AI-01: Career Roadmap Generation
- **Input**: User's target role (e.g., "Android Developer"), current skills (from Performance data), preparation time (weeks)
- **Prompt strategy**: System prompt sets Gemini as a "career mentor for software developers". User prompt includes structured context about current mastery + target. Gemini returns a week-by-week learning plan as JSON array.
- **Output schema**: `{ weeks: [{ week: number, focus: string, topics: string[], milestones: string }] }`

### AI-02: Personalized Problem Recommendations
- **Input**: User's completed topics + mastery level + weak areas
- **Prompt strategy**: Provide Gemini with the user's skill profile. Ask it to identify gaps and recommend specific practice problems with difficulty ratings.
- **Output schema**: `{ gaps: [{ skill: string, level: string }], recommendations: [{ title: string, difficulty: string, reason: string }] }`

### AI-03 + AI-04: Job Matching & Role Recommendations
- **Input**: User's overall skill profile + mastery percentages
- **Prompt strategy**: Provide a list of common software roles with skill requirements. Ask Gemini to score the user's readiness for each role and recommend the best-fit roles.
- **Output schema**: `{ matches: [{ role: string, readiness: number, missingSkills: string[], recommendation: string }] }`

## Android UI Components Needed
- **RoadmapScreen**: Displays the week-by-week roadmap in a vertical timeline or card layout
- **RecommendationsScreen**: Shows skill gaps and recommended problems
- **JobMatchScreen**: Displays role cards with readiness scores and missing skill indicators
- **AiViewModel**: Single ViewModel managing all three AI feature states
- **AiService**: Retrofit interface for the 3 AI endpoints

## Constraints
- Gemini responses are non-deterministic; backend must validate JSON structure before forwarding
- All AI endpoints require JWT authentication (user context needed for personalization)
- Response parsing should gracefully handle malformed LLM output with fallback error messages
