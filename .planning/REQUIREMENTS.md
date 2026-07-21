# Requirements

## v1 Requirements

### Authentication
- [ ] **AUTH-01**: User can register and log in via email/password.
- [ ] **AUTH-02**: System manages secure authentication via JWT and session preservation.
- [ ] **AUTH-03**: User can manage their profile.

### Dashboard & Navigation
- [ ] **DASH-01**: User navigates via Jetpack Navigation Component.
- [ ] **DASH-02**: Dashboard displays user progress, skill mastery, and leaderboard position.
- [ ] **DASH-03**: Dashboard displays AI-recommended topics.

### Learning Module
- [ ] **LEARN-01**: User accesses topic-wise learning content (DSA, OOP, OS, CN, SQL).
- [ ] **LEARN-02**: System tracks module and topic-wise progress.

### Problem Solving & Blocks
- [ ] **PROB-01**: User solves problems in an integrated coding editor with test cases.
- [ ] **PROB-02**: User can submit code, and system evaluates against test cases.
- [ ] **PROB-03**: User can drag-and-drop blocks in a visual block-based programming module with execution simulation.

### DSA Code Scramble (Web)
- [ ] **GAME-01**: User can view scrambled code blocks from a LeetCode problem.
- [ ] **GAME-02**: User can drag-and-drop blocks to reorder them in a workspace.
- [ ] **GAME-03**: System validates arrangement and shows green/red feedback for each block.
- [ ] **GAME-04**: System calculates and displays final accuracy score as a percentage.
- [ ] **GAME-05**: System falls back safely if alfa-leetcode-api is rate-limited.

### Competition
- [ ] **COMP-01**: Users can engage in real-time "multiplayer" coding battles.
- [ ] **COMP-02**: System applies timer and tracks scoring, updating a live leaderboard.

### AI Engine (Gemini)
- [ ] **AI-01**: AI generates an adaptive career roadmap based on target role, current skills, and prep time.
- [ ] **AI-02**: AI identifies skill gaps and recommends personalized problems.
- [ ] **AI-03**: AI assists in job matching, mapping profile skills to job role requirements.
- [ ] **AI-04**: AI recommends roles based on the user's readiness score.

### Performance Tracking
- [ ] **TRACK-01**: System logs problems solved, accuracy, time taken, and mastery score.

### Architecture
- [ ] **ARCH-01**: Android App structured using MVVM and Hilt for Dependency Injection.
- [ ] **ARCH-02**: Node.js backend relies on MongoDB schemas and robust RESTful API routing.

## Out of Scope
- Support for iOS/Web.
- Complex local sandbox execution (relying on backend or serverless for code evaluation initially).

## Traceability
*Updated by Roadmap*
