# DevPath

## What This Is
DevPath is an AI-powered competitive learning platform for software development students. It provides personalized roadmaps, topic learning (DSA, OOP, OS, CN, SQL), coding interfaces, multiplayer battles, and career matching. Built using Kotlin (Android) with Jetpack Compose & MVVM architecture on the frontend, and a Node.js (Express) backend powered by MongoDB and the Gemini API for LLM features.

## Core Value
Empower software development students through personalized, AI-driven learning paths, practical problem-solving modules, and competitive multiplayer environments to enhance real-world career readiness.

## Requirements

### Validated
(None yet — ship to validate)

### Active
- [ ] Implement Jetpack Compose native Android UI with MVVM, Hilt, and Jetpack Navigation.
- [ ] Develop interactive dashboards displaying user progress, skill mastery, and leaderboards.
- [ ] Build a learning module covering DSA, OOP, OS, CN, and SQL.
- [ ] Implement a Problem Solving Module with an integrated coding interface and test cases.
- [ ] Develop a Block-Based Programming Module for visual algorithm building.
- [ ] Create a Multiplayer Competition Module with WebSockets for real-time coding battles.
- [ ] Support LLM functionality (Gemini API) for AI recommendation, skill gap analysis, and roadmap generation.
- [ ] Implement a Job & Career Module to match skills with job roles.
- [ ] Secure JWT authentication via Node.js backend.
- [ ] Robust MongoDB storage for user data, performance metrics, and problems.

### Out of Scope
- [ ] iOS and web client applications in v1 (Focus remains on scalable Android app).
- [ ] On-device local LLM execution. 

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Kotlin + Jetpack Compose + MVVM + Hilt | Aligns with standard, modern Android development practices. | — Pending |
| Node.js backend with MongoDB | Lightweight backend that pairs easily with WebSockets for multiplayer code battles. | — Pending |

## Evolution
This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-04-12 after re-initialization*
