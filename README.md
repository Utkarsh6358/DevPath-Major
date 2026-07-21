# DevPath Major

> **Note:** This project is currently in development.

## 🚀 General Idea

**DevPath** is a personalized learning, career growth, and interview preparation platform for developers. It bridges the gap between learning algorithms and landing a job by combining a gamified coding experience with AI-driven career insights. 

The platform tracks a user's skills through a "DSA Game" and analyzes their uploaded resume to generate a personalized learning roadmap. It provides actionable feedback to help candidates land roles at their "Dream Companies" and recommends live job listings that match their current skill set, identifying any gaps they need to fill.

## 🏗️ Architecture

The project is structured as a full-stack application:
- **Frontend (`/frontend`)**: A modern, glassmorphic dashboard built with TypeScript/Vite.
- **Backend (`/backend`)**: A Node.js/Express API powered by MongoDB for user authentication, game analytics, and dashboard persistence.
- **AI Service (`/backend/ai`)**: A dedicated Python service handling LLMs, vector stores, resume extraction, and job matching heuristics.
- **Mobile (`/android`)**: An Android client application.

## 📈 Current Progress

### ✅ Completed
* **Frontend App Shell & Dashboard**: Implemented a responsive sidebar dashboard with a futuristic dark theme.
* **Authentication System**: Built UI and backend routes for Login, Register, and Google Sign-in, utilizing JWTs and bcrypt. Includes a local fallback mode.
* **Onboarding Flow**: Users can input their goals, experience level, and upload a resume to tailor their experience.
* **DSA Game Integration**: The coding blocks game successfully emits analytics (XP, streaks, accuracy) which are visualized on the dashboard.
* **Dream Company Analyzer**: Heuristic engine that evaluates user readiness for target companies based on their resume and game performance.
* **Job Recommendations**: Matching engine that suggests roles based on skills, and highlights missing requirements for the user to learn.
* **Database Models**: MongoDB schemas defined for `User` and `UserProfile`.

### 🚧 In Progress / Next Steps
* **Full AI Integration**: The frontend currently relies on deterministic heuristics for skill analysis; working on wiring up the Python AI microservice for true LLM-backed insights.
* **Advanced Resume Parsing**: Moving from basic frontend text extraction to a robust backend pipeline (PDF/DOCX) using AI.
* **Live Job Listings**: Transitioning from curated fallback jobs to live API integrations (e.g., Remotive).
* **Android App Parity**: Connecting the Android client to the new authentication and dashboard APIs.
* **Production Hardening**: Adding automated tests, real email delivery for password resets, and backend security middleware (rate limiting, helmet, etc.).
