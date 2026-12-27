# DevPath Major — Testing & Validation Report (`test_cases.md`)

## 1. Testing Methodology

Testing was conducted across three layers:
1. **Automated End-to-End (E2E) Browser Testing (Playwright + Chromium)**: Executed against the live Vite development server (`http://localhost:5173`) using the repository's existing Playwright test suite (`e2e/`).
2. **Interactive Feature & Responsive Verification (Playwright Automation)**: Systematic manual-style scripted walkthrough of every frontend module, form, modal, and responsive viewport (`1440x900` desktop and `390x844` mobile), capturing 21 real application screenshots.
3. **Backend Unit & Integration Testing (Node.js)**: Executed `backend/tests/xpProgression.test.js` directly via Node.js and attempted to start the Express backend (`backend/server.js`).

> **Environment Scope Note:** In the test environment, the Express backend (`backend/server.js`) could not connect to the configured MongoDB Atlas cluster (`ENOTFOUND _mongodb._tcp.cluster0.rluddwu.mongodb.net`), and neither a local `mongod` instance nor the Python FastAPI AI microservice (`:8000`) was running. Accordingly, all frontend modules were verified running in **Local Secure Fallback / Demo Mode**, while database-dependent backend routes and LLM microservice endpoints are explicitly marked as **Blocked / Untested in Live DB Mode**.

---

## 2. Automated E2E Test Suite Results (`npx playwright test`)

Executed command: `npx playwright test e2e/landing.spec.ts e2e/auth.spec.ts e2e/demo-dashboard.spec.ts e2e/navigation.spec.ts`

| Test Suite File | Total Tests | Passed | Failed | Execution Time | Status |
|---|---:|---:|---:|---:|---|
| `e2e/landing.spec.ts` | 10 | 10 | 0 | 8.3s | **PASS** |
| `e2e/auth.spec.ts` | 10 | 10 | 0 | ~3.0s | **PASS** |
| `e2e/demo-dashboard.spec.ts` | 17 | 17 | 0 | ~8.0s | **PASS** |
| `e2e/navigation.spec.ts` | 10 | 10 | 0 | ~5.7s | **PASS** |
| **Total E2E Verified** | **47** | **47** | **0** | **25.0s** | **100% PASS** |

---

## 3. Detailed Functional Test Cases

| Test ID | Module | Test Case Description | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| **TC-01** | Landing Page | Load `/` at `1440x900` and verify hero, nav links, cockpit showcase, and CTA buttons. | Page renders with `DevPath v2.0`, ambient glow orbs, cockpit preview, and zero console errors. | Rendered cleanly; all 10 `landing.spec.ts` assertions passed. | **PASS** |
| **TC-02** | Authentication | Click Sign In, switch between Login, Register, and Reset tabs, verify form fields. | Login shows email/password; Register adds name/confirmPassword; Reset hides password. | All tab transitions and form inputs worked as expected. | **PASS** |
| **TC-03** | Demo Mode | Click `#demoLogin` / `#landingNavDemoBtn` to enter Demo Dashboard. | Session initializes with sample analytics, XP HUD, and sidebar navigation. | Entered dashboard immediately in `Local secure fallback` mode. | **PASS** |
| **TC-04** | Dashboard Overview | Verify XP Progression HUD, Level 7 badge, 5-day streak, Readiness ring (78%), Skill Score (89/100), and Achievements. | All metrics, progress bars, and badge cards render accurately. | All widgets rendered with accurate sample data. | **PASS** |
| **TC-05** | DSA Blocks Game | Navigate to DSA Game, load Two Sum, click `Check order` and `Run test`. | Problem statement, scrambled Java blocks, and feedback/percentage telemetry update. | Game mounted `#dsaGameMount`, rendered scrambled blocks, and updated feedback on click. | **PASS** |
| **TC-06** | Aptitude Arena | Navigate to Aptitude, verify 3 categories (Quantitative, Logical, Verbal), open practice modal. | Category cards load via fallback metadata; clicking Practice opens configuration modal. | Hub and modal rendered; remote stats/topics logged expected fallback warning without backend. | **PARTIAL** |
| **TC-07** | 6-Week Roadmap | Navigate to Roadmap and toggle problem completion checkbox. | 6-week timeline renders 36 problems; toggling updates solved count & percentage. | Roadmap rendered and checkbox toggle updated progress state in UI. | **PASS** |
| **TC-08** | Job Radar | Navigate to Jobs, inspect role cards, and filter using `Remote Only` checkbox. | Job cards display match % and missing skills; filter updates visible list. | Job cards rendered and checkbox filter applied cleanly. | **PASS** |
| **TC-09** | Dream Company | Navigate to Dream Co., enter `Microsoft`, and submit analysis form. | Readiness breakdown, skill match, and gap recommendations render for Microsoft. | Analysis card rendered with readiness score and recommendations. | **PASS** |
| **TC-10** | Profile & Settings | Navigate to Profile section and inspect preferences, resume insights, and account actions. | User preferences, resume upload zone, and XP/profile controls render. | Profile view rendered cleanly with all controls. | **PASS** |
| **TC-11** | Responsive Design | Resize viewport to `390x844` (mobile) on both Landing Page and Dashboard. | Layout adapts without horizontal overflow or overlapping text. | Mobile layouts adapted cleanly in both views. | **PASS** |
| **TC-12** | XP Progression Unit Tests | Run `node backend/tests/xpProgression.test.js`. | Mathematical curve, streak date logic, and DB anti-farming tests pass. | Test Groups 1 (Curve) and 2 (Streak Logic) **PASSED**; Test Group 3 timed out waiting for MongoDB. | **PARTIAL** |
| **TC-13** | Backend REST API & MongoDB | Start `backend/server.js` and test live `/api/v1/*` endpoints. | Express connects to MongoDB and serves `/health` and protected routes. | Failed with `ENOTFOUND _mongodb._tcp.cluster0.rluddwu.mongodb.net`. | **BLOCKED** |
| **TC-14** | Python AI Microservice | Start `backend/ai/main.py` and test Gemini resume extraction & matching. | FastAPI starts on `:8000` and processes PDF/DOCX via Gemini API. | Not started/tested in offline environment (no live Gemini API / MongoDB). | **UNTESTED** |
| **TC-15** | Socket.IO 1v1 Battles | Connect two WebSocket clients to `battleSocket.js` matchmaking queue. | Two players match into a `battle_*` room with 120s timer sync. | Not tested (requires running Node.js backend). | **UNTESTED** |

---

## 4. Issues & Limitations Observed

1. **MongoDB Atlas DNS Dependency**: `backend/.env` points to an external MongoDB Atlas cluster (`cluster0.rluddwu.mongodb.net`), which fails when offline or behind a restricted network.
2. **Aptitude Quiz Session Execution**: While the Aptitude Hub and Practice Configuration Modal work in fallback mode, starting a live timed quiz session (`POST /api/v1/aptitude/session/start`) requires the Node.js backend + MongoDB.
3. **Frontend Fallback Resilience**: The frontend gracefully handles backend unavailability by falling back to `localStorage` and deterministic heuristics without crashing (`0` uncaught page errors during the entire Playwright walkthrough).
