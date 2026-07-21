# DevPath Auth And Personalized Dashboard Integration

## Updated Project Structure

```text
backend/
  controllers/
    authController.js
    dashboardController.js
  middleware/
    authMiddleware.js
  models/
    User.js
    UserProfile.js
  routes/
    authRoutes.js
    dashboardRoutes.js
  server.js

frontend/
  src/
    api.ts
    dsaGame.ts
    main.ts
    style.css
```

## Modified Files

- `frontend/src/api.ts`: auth client, local secure fallback, onboarding model, resume analyzer, analytics engine, job matcher, company analyzer.
- `frontend/src/main.ts`: auth UI, onboarding UI, sidebar dashboard, game route, roadmap, jobs, dream-company analyzer, profile/resume view.
- `frontend/src/dsaGame.ts`: emits analytics events for problem load, check, test run, and solved state.
- `frontend/src/style.css`: responsive auth/dashboard styling, charts, badges, sidebar, widgets, filters.
- `backend/models/User.js`: supports local and Google providers, avatars, password reset tokens, optional password for OAuth users.
- `backend/controllers/authController.js`: register, login, Google login, forgot/reset password, profile read/update.
- `backend/routes/authRoutes.js`: auth route expansion.
- `backend/server.js`: dashboard route mounted at `/api/v1/dashboard`.

## New Files

- `backend/models/UserProfile.js`: onboarding, preferences, resume insights, game analytics, achievements.
- `backend/controllers/dashboardController.js`: personalized dashboard, game analytics, job recommendations, dream-company analysis.
- `backend/routes/dashboardRoutes.js`: protected dashboard API routes.
- `AUTH_DASHBOARD_INTEGRATION.md`: this integration guide.

## Backend Setup

1. Create `backend/.env`.

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/devpath
JWT_SECRET=replace-with-long-random-secret
GEMINI_API_KEY=optional-for-existing-ai-routes
```

2. Start MongoDB.
3. Run backend:

```bash
cd backend
npm install
npm run dev
```

4. Run frontend:

```bash
cd frontend
npm install
npm run dev
```

Optional frontend API override:

```env
VITE_DEVPATH_API_BASE=http://localhost:3000/api/v1
```

## Database Schema

`User`

- `email`: unique, lowercased login identity.
- `password`: bcrypt hash for local users.
- `name`: display name.
- `avatarUrl`: profile image.
- `authProvider`: `local` or `google`.
- `googleId`: OAuth provider id when available.
- `passwordResetToken`, `passwordResetExpires`: reset flow fields.

`UserProfile`

- `user`: unique reference to `User`.
- `onboardingComplete`: gates dashboard after first login.
- `preferences`: `interestArea`, `experienceLevel`, `weeklyHours`, `dreamCompanies`, `goal`.
- `resumeInsights`: extracted skills, technologies, experience, projects, weak areas, summary, confidence.
- `analytics`: current score, high score, XP, streak, rank, accuracy, speed, solved count, attempts, growth, achievements.

## Authentication Flow

1. User registers or logs in from frontend.
2. Frontend calls `/api/v1/auth/register` or `/api/v1/auth/login`.
3. Backend validates request, hashes password with bcrypt on save, returns JWT.
4. Frontend persists session in `localStorage` for persistent login.
5. Protected backend routes require `Authorization: Bearer <token>`.
6. Logout clears persisted session.
7. Forgot password uses `/api/v1/auth/forgot-password`, stores short-lived reset token server-side.
8. Google auth route exists at `/api/v1/auth/google`; production can replace current profile payload with Google ID token verification.

If backend is unavailable, frontend falls back to local secure mode using SHA-256 password hashes in localStorage. Backend remains preferred production path.

## Dashboard Architecture

Frontend dashboard sections:

- `Overview`: readiness, skill score, XP, accuracy, speed, growth chart, achievements, weak areas.
- `DSA Game`: existing `DsaGame` mounted inside authenticated dashboard.
- `Roadmap`: personalized roadmap, next objectives, projects, challenges.
- `Jobs`: filtered recommendation cards with match percentage and apply links.
- `Dream Co.`: company probability, lacking areas, plan, learning path, mock prep.
- `Profile`: account, selected track, resume insights, resume re-upload.

Data source:

- `frontend/src/api.ts` owns domain logic and local persistence.
- `backend/controllers/dashboardController.js` mirrors same concepts for MongoDB-backed sync.

## Resume Parser Logic

Current parser is AI-ready heuristic extraction:

1. Browser accepts `.pdf`, `.doc`, `.docx`, `.txt`.
2. Frontend reads file text where browser allows it.
3. `analyzeResumeText()` scans known skill and weak-area keywords.
4. It extracts project-like lines and experience-like lines.
5. It computes confidence from skill, project, and experience signals.
6. It stores extracted profile in session and `UserProfile.resumeInsights`.

Production upgrade path:

- Add backend multipart upload.
- Use `pdf-parse` for PDF and `mammoth` for DOCX.
- Send parsed text to an AI extraction service that returns strict JSON.

## Job Recommendation Logic

Current implementation:

- Backend first tries Remotive live remote job listings.
- If provider fetch fails, it uses a curated fallback job pool.
- Scores jobs from readiness, selected interest, resume skills, and game analytics.
- Supports filters: remote, internship, full-time, experience level.
- Uses LinkedIn search URLs as apply links.

Production upgrade path:

- Add provider adapters in backend, for example Remotive, Arbeitnow, Greenhouse, Lever.
- Normalize listings to `{ title, company, salaryRange, requiredSkills, applyLink }`.
- Cache provider responses.
- Blend live required skills with DevPath readiness score.

## Dream Company Logic

`analyzeDreamCompany()` combines:

- Selected interest area.
- Resume skill coverage.
- Game accuracy, streak, solved count, speed.
- Experience level.
- Brand difficulty penalty for highly competitive companies.

Output:

- Estimated selection probability.
- Missing areas.
- Improvement plan.
- Learning path.
- Mock preparation suggestions.

## Protected Routes

```text
GET  /api/v1/auth/profile
PUT  /api/v1/auth/profile
GET  /api/v1/dashboard/me
POST /api/v1/dashboard/analytics/game-event
GET  /api/v1/dashboard/jobs
POST /api/v1/dashboard/dream-company
```

## Integration Steps

1. Start backend and MongoDB.
2. Start frontend.
3. Register account.
4. Complete onboarding.
5. Upload resume.
6. Open DSA Game and solve/check problems.
7. Review dashboard analytics and roadmap.
8. Filter jobs.
9. Analyze dream company.

The frontend works without backend through local fallback, but production should run backend with MongoDB and a strong `JWT_SECRET`.
