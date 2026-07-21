# DevPath Updates

## What Changed Or Added

### Frontend

- Reworked `frontend/src/main.ts` into a full authenticated app shell.
- Added login, register, forgot-password, Google sign-in button, demo login, logout, and persistent session restore.
- Added first-login onboarding flow:
  - Interest area selection.
  - Experience level selection.
  - Weekly learning hours.
  - Goal input.
  - Optional resume upload.
- Added personalized dashboard sections:
  - Overview.
  - DSA Game.
  - Roadmap.
  - Jobs.
  - Dream Company Analyzer.
  - Profile.
- Added sidebar navigation and protected dashboard-style layout.
- Added user profile widgets:
  - Name.
  - Email.
  - Avatar.
  - Interest area.
  - Experience level.
  - Skill score.
  - Resume insights.
- Added game/coding analytics UI:
  - Current score.
  - High score.
  - XP.
  - Streak.
  - Rank.
  - Accuracy.
  - Average speed.
  - Solved count.
  - Match history.
  - Skill growth chart.
  - Achievement badges.
- Added personalized progress engine:
  - Roadmap.
  - Next objectives.
  - Recommended topics.
  - Weak areas.
  - Suggested projects.
  - Suggested coding challenges.
- Added AI-style skill analysis logic:
  - Readiness percentage.
  - Confidence score.
  - Skill gap analysis.
- Added job recommendation section:
  - Job title.
  - Company.
  - Salary range.
  - Required skills.
  - Match percentage.
  - Apply link.
  - Remote/internship/full-time/level filters.
- Added job-requirement skill learning option:
  - Detects required skills from recommended jobs.
  - Compares them with resume/profile skills.
  - Recommends new skills to learn.
  - Shows priority, source jobs, learning path, project idea, and practice challenge.
  - Adds a learn link for each recommended skill.
- Added dream company analyzer:
  - Selection probability.
  - Missing areas.
  - Improvement plan.
  - Learning path.
  - Mock prep suggestions.
- Updated `frontend/src/api.ts` with client-side domain logic:
  - Auth flow.
  - Local fallback session store.
  - Onboarding state.
  - Resume analysis.
  - Analytics scoring.
  - Job matching.
  - Dream company analysis.
- Updated `frontend/src/dsaGame.ts` so existing DSA Blocks game emits analytics events:
  - `problem_loaded`.
  - `order_checked`.
  - `test_run`.
  - `problem_solved`.
- Updated `frontend/src/style.css`:
  - Futuristic dark theme.
  - Sidebar.
  - Glass panels.
  - Responsive dashboard.
  - Badges.
  - Charts.
  - Progress rings.
  - Job cards.
  - Resume cards.

### Backend

- Expanded `backend/controllers/authController.js`:
  - Register.
  - Login.
  - Google auth endpoint.
  - Forgot password.
  - Reset password.
  - Profile read.
  - Profile update.
- Updated `backend/models/User.js`:
  - Optional password for OAuth users.
  - `authProvider`.
  - `avatarUrl`.
  - `googleId`.
  - Password reset token fields.
  - bcrypt hashing preserved.
- Added `backend/models/UserProfile.js`:
  - Onboarding data.
  - Preferences.
  - Resume insights.
  - Game analytics.
  - Attempts.
  - Growth chart data.
  - Achievements.
- Added `backend/controllers/dashboardController.js`:
  - Personalized dashboard generation.
  - Game analytics update.
  - Job recommendation endpoint.
  - Dream company analyzer endpoint.
- Added `backend/routes/dashboardRoutes.js`.
- Updated `backend/routes/authRoutes.js`.
- Updated `backend/server.js` to mount `/api/v1/dashboard`.

### Documentation

- Added `AUTH_DASHBOARD_INTEGRATION.md`:
  - Updated structure.
  - Modified files.
  - New files.
  - Backend setup.
  - Database schema.
  - Auth flow.
  - Dashboard architecture.
  - Resume parser logic.
  - Job recommendation logic.
  - Integration guide.
- Added this `UPDATES.md` file.

## What Was Verified

- Frontend production build passed:

```bash
npm run build
```

- Backend changed files passed syntax checks:

```bash
node --check backend/controllers/authController.js
node --check backend/controllers/dashboardController.js
node --check backend/models/UserProfile.js
node --check backend/server.js
```

- Browser smoke test passed for:
  - Auth page.
  - Demo dashboard.
  - Jobs page.
  - Dream company analyzer.
  - DSA Game mount.
  - No console errors seen during smoke test.

## Things From First Prompt Not Fully Done

### Google Authentication

- Added Google auth UI button and backend `/api/v1/auth/google` endpoint.
- Not fully production-ready OAuth yet.
- Missing real Google ID token verification with Google OAuth client credentials.
- Missing OAuth consent redirect flow.

### Email Delivery For Forgot Password

- Backend creates reset token.
- Frontend shows reset request success.
- No real email provider integrated yet.
- Need SMTP, SendGrid, Resend, AWS SES, or similar.

### Resume PDF/DOC Parsing

- Resume upload UI exists.
- Heuristic text analyzer exists.
- Browser `file.text()` works best for `.txt` and text-readable files.
- Real PDF/DOC/DOCX extraction is not production-grade yet.
- Need backend upload with:
  - `multer`.
  - `pdf-parse` for PDF.
  - `mammoth` for DOCX.
  - strict AI JSON extraction optional.

### Real AI Skill Analysis

- AI-ready scoring architecture exists.
- Current frontend uses deterministic heuristics.
- Backend existing Gemini routes still exist.
- New dashboard does not yet call Gemini for every dashboard analysis.
- Need connect dashboard analysis to real AI provider if desired.

### Live Job Listings

- Backend tries Remotive API, then falls back to curated jobs.
- Frontend currently uses local job recommendations from `api.ts`.
- Frontend is not yet calling `/api/v1/dashboard/jobs`.
- Need connect frontend jobs UI to backend live listings for production.

### Backend Runtime Verification

- Backend syntax checks passed.
- Backend was not fully runtime-tested with MongoDB because server start hit Windows/sandbox process issues and then user asked to stop background activity.
- Need run backend with MongoDB active and verify all endpoints.

### Database Persistence From Frontend

- Backend schema and routes exist.
- Frontend still stores most dashboard state locally for offline fallback.
- Need add remote sync calls for:
  - Onboarding save.
  - Resume insights save.
  - Game event sync.
  - Job fetch.
  - Dream company analysis.

### Android App

- Android project was not updated.
- Existing request focused on current frontend coding game/project.
- If Android must share auth/dashboard, it needs matching API integration and screens.

### Production Security Hardening

- JWT auth exists.
- Password hashing exists.
- Still needed:
  - Strong required `JWT_SECRET`.
  - HTTPS-only deployment.
  - Rate limiting.
  - Helmet/security headers.
  - Refresh token/session rotation.
  - CSRF strategy if using cookies.
  - Input validation middleware.
  - Audit logging.

### Tests

- No automated unit/integration tests added.
- Need tests for:
  - Auth controller.
  - Profile/dashboard controller.
  - Resume analyzer.
  - Game analytics scoring.
  - Job/company scoring.
  - Frontend auth/onboarding flows.

## Things Not Working Or Need More Work

### Backend Dev Server

- `npm run dev` uses `node --watch server.js`.
- In this environment, Node watch mode hit:

```text
Error: spawn EPERM
```

- Workaround: run `node server.js` directly in normal terminal, or adjust script:

```json
"dev": "node server.js"
```

### MongoDB Dependency

- Backend requires MongoDB at:

```text
mongodb://localhost:27017/devpath
```

- If MongoDB is not running, backend will not start.
- Frontend still works in local fallback mode.

### PowerShell `Start-Process`

- Some background starts failed with:

```text
Item has already been added. Key in dictionary: 'Path' Key being added: 'PATH'
```

- Cause appears environment variable casing conflict in PowerShell process spawn.
- Workaround: run commands directly in terminal or use a clean shell session.

### Frontend Dev Ports

- Vite found ports `5173`, `5174`, and `5175` already in use during one run, then moved to `5176`.
- Background activities were later stopped.
- If port conflict returns, check and stop old Vite/Node processes.

### Resume Upload Limits

- Current frontend parser cannot reliably extract binary PDF/DOC text.
- Need backend parser for real resume ingestion.

### Google Auth Placeholder

- Current Google route trusts profile payload.
- Must verify Google ID token server-side before production.

### Password Reset Placeholder

- Reset token is created server-side.
- No email sent.
- No frontend reset-password form yet.

### Live Job Listings Not Fully Connected

- Backend has live Remotive fetch.
- Frontend still uses local job list.
- Need frontend fetch integration with authenticated token.

### Analytics Remote Sync

- DSA Game emits analytics to frontend.
- Frontend updates local session.
- Backend endpoint exists.
- Frontend does not yet POST game events to backend.

### Existing Git Worktree Noise

- Repo already had many Android build/cache changes before this work.
- These were not touched or cleaned.
- Important before commit: review/stage only intended files.

## Recommended Next Work

1. Start MongoDB and run backend with `node server.js`.
2. Wire frontend remote sync to dashboard endpoints.
3. Add real Google OAuth token verification.
4. Add backend resume upload/parser.
5. Add email provider for password reset.
6. Add tests.
7. Add production hardening middleware.
8. Decide whether Android app also needs same auth/dashboard.
