# Project Roadmap

**4 phases** | **20 requirements mapped** | All v1 requirements covered ✓

## Phases

| # | Phase | Goal | Requirements | Criteria |
|---|-------|------|--------------|----------|
| 1 | Foundation & Auth | 1/1 | Complete   | 2026-04-12 |
| 2 | Learning & Dashboard | 1/1 | Complete   | 2026-04-12 |
| 3 | AI Roadmap Engine | 1/1 | Complete   | 2026-04-12 |
| 4 | Competition & Solving | 1/1 | Complete   | 2026-04-12 |

### Phase 5: Create frontend web application for DSA Code Reordering Game

**Goal:** Build a "DSA Code Scramble" web standalone application that connects to the `alfa-leetcode-api`. Validate problems and allow users to correctly organize block sequences to learn algorithms interactively.
**Requirements**: GAME-01, GAME-02, GAME-03, GAME-04, GAME-05
**Depends on:** Phase 4
**Plans:** 1 plans

Plans:
- [ ] 05-PLAN.md (Rebuild Scrambler Game with drag-and-drop code blocks and premium VS Code UI)

### Phase 6: create the webpage as in CONTEXT.md

**Goal:** [To be planned]
**Requirements**: TBD
**Depends on:** Phase 5
**Plans:** 0 plans

Plans:
- [ ] TBD (run /gsd-plan-phase 6 to break down)

---

## Phase Details

### Phase 1: Foundation & Auth (Current)
**Goal:** Establish Android MVVM+Hilt architecture and a secure Node.js JWT backend.
**Requirements:** 
- AUTH-01: Register & login.
- AUTH-02: JWT auth management.
- AUTH-03: Profile management.
- ARCH-01: MVVM + Hilt setup.
- ARCH-02: Node.js + Express setup.

**Success Criteria:**
1. Android app structured with Jetpack Compose, MVVM, and Hilt.
2. Node.js backend handles signup, login, returning JWT tokens.
3. Android app maintains secure token session across restarts.
4. User can update profile info dynamically syncing to DB.

### Phase 2: Learning & Dashboard
**Goal:** Create Compose UI for the application dashboard and persistent MongoDB tracking schemas.
**Requirements:** 
- DASH-01: Jetpack Navigation component.
- DASH-02: Dashboard presentation of progress/leaderboards.
- DASH-03: Quick-view AI recommendations.
- LEARN-01: Access topic content.
- LEARN-02: Topic tracking.
- TRACK-01: Performance tracking logging.

**Success Criteria:**
1. Jetpack Navigation routes between Auth, Dashboard, and Learning views smoothly.
2. MongoDB schemas implemented for User, Performance, and Topics.
3. User can click through learning topics, completing them and seeing progress update via API.

### Phase 3: AI Roadmap Engine
**Goal:** Implement Gemini integration and prompt engineering logic to generate personalized roadmaps and match careers.
**Requirements:** 
- AI-01: Career roadmap generation.
- AI-02: Personalized problem mapping.
- AI-03: Job mapping analysis.
- AI-04: Role recommendations.

**Success Criteria:**
1. User provides target role and prep time, backend returns structured roadmap from Gemini.
2. User's skill gaps trigger a prompt to Gemini predicting specific recommended problems.
3. System fetches mocked Job roles and matches them to User readiness via LLM.
4. AI responses correctly parsed and elegantly rendered in Jetpack Compose UI.

### Phase 4: Competition & Solving
**Goal:** Develop WebSockets-driven competitive modules along with the problem-solving environments.
**Requirements:** 
- COMP-01: Multiplayer coding battles.
- COMP-02: Timing & scoring live sync.
- PROB-01: Code editor.
- PROB-02: Code evaluation pipeline.
- PROB-03: Block-based programming visualization.

**Success Criteria:**
1. User can invoke WebSocket connection to pair with another mock user in real-time.
2. Code editor allows text input with primitive highlighting, submitting code to node backend.
3. Block-based interface allows drag-and-drop actions logging algorithm sequences.
4. WebSocket leaderboard pushes score change to clients live.
