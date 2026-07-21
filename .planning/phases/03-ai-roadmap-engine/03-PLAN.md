---
wave: 1
depends_on: ["Phase 1", "Phase 2"]
files_modified:
  - backend/package.json
  - backend/.env.example
  - backend/services/geminiService.js
  - backend/controllers/aiController.js
  - backend/routes/aiRoutes.js
  - backend/server.js
  - android/app/src/main/java/com/devpath/data/network/AiService.kt
  - android/app/src/main/java/com/devpath/data/repository/AiRepository.kt
  - android/app/src/main/java/com/devpath/di/AppModule.kt
  - android/app/src/main/java/com/devpath/ui/ai/AiViewModel.kt
  - android/app/src/main/java/com/devpath/ui/ai/RoadmapScreen.kt
  - android/app/src/main/java/com/devpath/ui/ai/RecommendationsScreen.kt
  - android/app/src/main/java/com/devpath/ui/ai/JobMatchScreen.kt
  - android/app/src/main/java/com/devpath/ui/dashboard/DashboardScreen.kt
autonomous: true
---

# Phase 3: AI Roadmap Engine Plan

## Objective
Implement the Gemini-powered AI features — Career Roadmap Generation, Skill-Gap Recommendations, and Job-Role Matching — with a secure backend proxy and elegantly rendered Compose UI.

## Requirements Covered
- **AI-01**: Career roadmap generation.
- **AI-02**: Personalized problem mapping.
- **AI-03**: Job mapping analysis.
- **AI-04**: Role recommendations.

## Backend Tasks

```xml
<task>
  <action>
    Install `@google/generative-ai` dependency in `backend/package.json`.
    Update `backend/.env.example` to include `GEMINI_API_KEY=your_gemini_api_key_here`.
  </action>
  <read_first>
    - backend/package.json
    - backend/.env.example
  </read_first>
  <acceptance_criteria>
    - package.json contains "@google/generative-ai"
    - .env.example contains "GEMINI_API_KEY="
  </acceptance_criteria>
</task>

<task>
  <action>
    Create `backend/services/geminiService.js` — a reusable Gemini client wrapper.
    Initialize GoogleGenerativeAI with the API key from env.
    Export a `generateContent(systemPrompt, userPrompt)` function that:
    1. Creates a generative model instance (`gemini-2.0-flash`)
    2. Sends the prompt with `responseMimeType: "application/json"`
    3. Parses the response text as JSON
    4. Returns the parsed object
    5. Wraps everything in try/catch with meaningful error messages
  </action>
  <acceptance_criteria>
    - geminiService.js exports a generateContent function
    - Uses @google/generative-ai SDK
  </acceptance_criteria>
</task>

<task>
  <action>
    Create `backend/controllers/aiController.js` with 3 controller functions:

    1. **generateRoadmap**: Accepts `{ targetRole, prepTimeWeeks }` from request body. Fetches user's Performance from DB. Constructs a system prompt positioning Gemini as a career mentor. User prompt includes the target role, current mastery level, completed topics, and prep time. Instructs Gemini to return JSON matching: `{ weeks: [{ week, focus, topics[], milestones }] }`.

    2. **getRecommendations**: No request body needed. Fetches user's Performance + completed topics. Constructs prompt asking Gemini to analyze skill gaps and recommend practice problems. Output schema: `{ gaps: [{ skill, level }], recommendations: [{ title, difficulty, reason }] }`.

    3. **getJobMatches**: No request body needed. Fetches user's Performance. Constructs prompt listing common software roles and asking Gemini to score readiness. Output schema: `{ matches: [{ role, readiness, missingSkills[], recommendation }] }`.

    All three must handle Gemini errors gracefully, returning 500 with a descriptive message if parsing fails.
  </action>
  <read_first>
    - backend/services/geminiService.js
    - backend/models/Performance.js
    - backend/models/Topic.js
  </read_first>
  <acceptance_criteria>
    - aiController.js exports generateRoadmap, getRecommendations, getJobMatches
    - Each function calls geminiService.generateContent
    - Each function fetches user data from MongoDB for context
  </acceptance_criteria>
</task>

<task>
  <action>
    Create `backend/routes/aiRoutes.js` with JWT-protected routes:
    - POST `/roadmap` → generateRoadmap
    - GET `/recommendations` → getRecommendations
    - GET `/job-matches` → getJobMatches

    Update `backend/server.js` to mount at `/api/v1/ai`.
  </action>
  <read_first>
    - backend/server.js
    - backend/middleware/authMiddleware.js
  </read_first>
  <acceptance_criteria>
    - aiRoutes.js uses protect middleware on all routes
    - server.js mounts '/api/v1/ai'
  </acceptance_criteria>
</task>
```

## Android Tasks

```xml
<task>
  <action>
    Create `android/.../data/network/AiService.kt` with Retrofit interface:
    - `@POST("api/v1/ai/roadmap")` accepting `RoadmapRequest(targetRole, prepTimeWeeks)` → `RoadmapResponse`
    - `@GET("api/v1/ai/recommendations")` → `RecommendationsResponse`
    - `@GET("api/v1/ai/job-matches")` → `JobMatchResponse`

    Define all data classes for request/response models matching the backend JSON schemas.

    Create `android/.../data/repository/AiRepository.kt` wrapping these calls with Result types.

    Update `AppModule.kt` to provide `AiService`.
  </action>
  <read_first>
    - android/app/src/main/java/com/devpath/di/AppModule.kt
    - android/app/src/main/java/com/devpath/data/network/LearningService.kt
  </read_first>
  <acceptance_criteria>
    - AiService.kt defines typed Retrofit endpoints
    - AiRepository.kt wraps calls with Result
    - AppModule provides AiService
  </acceptance_criteria>
</task>

<task>
  <action>
    Create `android/.../ui/ai/AiViewModel.kt` using `@HiltViewModel`.

    Define `AiUiState` data class with fields: `isLoading`, `roadmap: RoadmapResponse?`, `recommendations: RecommendationsResponse?`, `jobMatches: JobMatchResponse?`, `error: String?`.

    Implement `generateRoadmap(targetRole, prepTimeWeeks)`, `loadRecommendations()`, and `loadJobMatches()` functions that update state via coroutines.
  </action>
  <read_first>
    - android/app/src/main/java/com/devpath/ui/learning/LearningViewModel.kt
  </read_first>
  <acceptance_criteria>
    - AiViewModel injects AiRepository
    - Exposes StateFlow<AiUiState>
  </acceptance_criteria>
</task>

<task>
  <action>
    Create 3 Compose UI screens:

    1. **RoadmapScreen.kt**: Input form for target role + prep time (weeks). A "Generate" button triggers the AI call. Results render as a vertical timeline of week cards showing focus area, topics list, and milestone text.

    2. **RecommendationsScreen.kt**: Auto-loads on entry. Shows skill gap chips at the top. Below, a LazyColumn of recommended problem cards with difficulty badge and reason text.

    3. **JobMatchScreen.kt**: Auto-loads on entry. Shows role cards with a circular readiness percentage indicator, missing skills chips, and recommendation text.
  </action>
  <acceptance_criteria>
    - All 3 screens use hiltViewModel() and observe AiUiState
    - RoadmapScreen has input fields + generate button
    - RecommendationsScreen and JobMatchScreen auto-load data
  </acceptance_criteria>
</task>

<task>
  <action>
    Update `DashboardScreen.kt`: Add 2 new tabs to the bottom navigation — "AI Roadmap" (icon: AutoAwesome) and "Jobs" (icon: Work). Wire them to the new screens. Adjust the sealed class DashboardTab to include the new entries.
  </action>
  <read_first>
    - android/app/src/main/java/com/devpath/ui/dashboard/DashboardScreen.kt
  </read_first>
  <acceptance_criteria>
    - BottomNav has 5 tabs: Home, Learning, AI Roadmap, Jobs, Profile
    - New tabs route to RoadmapScreen and JobMatchScreen
  </acceptance_criteria>
</task>
```

## Verification
1. Backend: POST to `/api/v1/ai/roadmap` with valid JWT + body returns structured week-by-week JSON.
2. Backend: GET `/api/v1/ai/recommendations` returns gaps + recommendations JSON.
3. Backend: GET `/api/v1/ai/job-matches` returns role matches with readiness scores.
4. Android: All 3 AI screens render properly with loading/error/success states.
5. Android: DashboardScreen shows 5 functional navigation tabs.
