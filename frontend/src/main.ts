import './style.css';
import './landing.css';
import { renderLandingPage } from './landing';
import triggerConfetti from './confetti';
import DsaGame, { type DsaGameEvent } from './dsaGame';

// ─── Role Roadmap Visual Data ─────────────────────────────────────────────────
const ROLE_ROADMAP_VISUAL: Record<string, { roleTitle: string; weeks: { week: number; topics: string[] }[] }> = {
  frontend: {
    roleTitle: 'Frontend Developer',
    weeks: [
      { week: 1, topics: ['Arrays & Hashing', 'Two Pointers', 'Strings'] },
      { week: 2, topics: ['Sliding Window', 'Stack', 'Hashing'] },
      { week: 3, topics: ['Binary Search', 'Intervals', 'Linked Lists'] },
      { week: 4, topics: ['Trees', 'Graphs', 'Matrix'] },
      { week: 5, topics: ['Backtracking', 'Heap', 'Greedy'] },
      { week: 6, topics: ['Dynamic Programming', 'Graphs', 'Design'] },
    ],
  },
  backend: {
    roleTitle: 'Backend Developer',
    weeks: [
      { week: 1, topics: ['Arrays & Hashing', 'Binary Search', 'Linked Lists'] },
      { week: 2, topics: ['Sliding Window', 'Stack', 'Intervals'] },
      { week: 3, topics: ['Trees', 'Heap', 'Graphs & BFS/DFS'] },
      { week: 4, topics: ['Topological Sort', 'Shortest Path', 'Graphs'] },
      { week: 5, topics: ['Dynamic Programming', 'Greedy', 'Heap'] },
      { week: 6, topics: ['Design & DS', 'DP', 'Graphs'] },
    ],
  },
  fullstack: {
    roleTitle: 'Full Stack Developer',
    weeks: [
      { week: 1, topics: ['Arrays & Hashing', 'Two Pointers', 'Sliding Window'] },
      { week: 2, topics: ['Stack', 'Binary Search', 'Linked Lists'] },
      { week: 3, topics: ['Intervals', 'Trees', 'Heap'] },
      { week: 4, topics: ['Graphs & BFS/DFS', 'Matrix', 'Topological Sort'] },
      { week: 5, topics: ['Backtracking', 'Greedy', 'Heap'] },
      { week: 6, topics: ['Dynamic Programming', 'Graphs', 'Design'] },
    ],
  },
  cybersecurity: {
    roleTitle: 'Cyber Security Engineer',
    weeks: [
      { week: 1, topics: ['Arrays & Hashing', 'Bit Manipulation', 'Strings'] },
      { week: 2, topics: ['Sliding Window', 'Stack', 'Linked Lists'] },
      { week: 3, topics: ['Trees', 'Graphs & BFS/DFS', 'Matrix'] },
      { week: 4, topics: ['Topological Sort', 'Shortest Path', 'Graphs'] },
      { week: 5, topics: ['Bit Manipulation', 'Heap', 'Dynamic Programming'] },
      { week: 6, topics: ['Design & DS', 'Graphs', 'Dynamic Programming'] },
    ],
  },
  networks: {
    roleTitle: 'Computer Networks Engineer',
    weeks: [
      { week: 1, topics: ['Arrays & Hashing', 'Binary Search', 'Stack'] },
      { week: 2, topics: ['Trees', 'Graphs & BFS/DFS', 'Matrix'] },
      { week: 3, topics: ['Topological Sort', 'Graphs', 'Shortest Path'] },
      { week: 4, topics: ['Shortest Path & MST', 'Heap', 'Greedy'] },
      { week: 5, topics: ['Graphs & BFS/DFS', 'Dynamic Programming', 'Topological Sort'] },
      { week: 6, topics: ['Shortest Path', 'Design & DS', 'DP'] },
    ],
  },
  aiml: {
    roleTitle: 'AI / ML Engineer',
    weeks: [
      { week: 1, topics: ['Arrays & Hashing', 'Matrix & Grid', 'Sliding Window'] },
      { week: 2, topics: ['Binary Search', 'Heap', 'Arrays'] },
      { week: 3, topics: ['Trees', 'Graphs & BFS/DFS', 'Matrix'] },
      { week: 4, topics: ['Backtracking', 'Graphs', 'Heap'] },
      { week: 5, topics: ['Dynamic Programming', 'Bit Manipulation', 'Greedy'] },
      { week: 6, topics: ['Dynamic Programming', 'Backtracking', 'Graphs'] },
    ],
  },
  datascience: {
    roleTitle: 'Data Science Analyst',
    weeks: [
      { week: 1, topics: ['Arrays & Hashing', 'Two Pointers', 'Sliding Window'] },
      { week: 2, topics: ['Binary Search', 'Heap', 'Intervals'] },
      { week: 3, topics: ['Matrix & Grid', 'Arrays & Hashing', 'Sliding Window'] },
      { week: 4, topics: ['Intervals', 'Greedy', 'Heap'] },
      { week: 5, topics: ['Dynamic Programming', 'Binary Search', 'Heap'] },
      { week: 6, topics: ['Dynamic Programming', 'Matrix', 'Arrays'] },
    ],
  },
  devops: {
    roleTitle: 'DevOps / Cloud Engineer',
    weeks: [
      { week: 1, topics: ['Arrays & Hashing', 'Binary Search', 'Intervals'] },
      { week: 2, topics: ['Heap', 'Stack', 'Linked Lists'] },
      { week: 3, topics: ['Trees', 'Graphs & BFS/DFS', 'Topological Sort'] },
      { week: 4, topics: ['Shortest Path', 'Graphs', 'Topological Sort'] },
      { week: 5, topics: ['Greedy', 'Heap', 'Intervals'] },
      { week: 6, topics: ['Design & DS', 'Dynamic Programming', 'Shortest Path'] },
    ],
  },
  competitive: {
    roleTitle: 'Competitive Programmer',
    weeks: [
      { week: 1, topics: ['Arrays & Hashing', 'Two Pointers', 'Sliding Window'] },
      { week: 2, topics: ['Binary Search', 'Stack', 'Intervals'] },
      { week: 3, topics: ['Trees', 'Graphs & BFS/DFS', 'Heap'] },
      { week: 4, topics: ['Shortest Path', 'Topological Sort', 'Graphs'] },
      { week: 5, topics: ['Backtracking', 'Greedy', 'Bit Manipulation'] },
      { week: 6, topics: ['Dynamic Programming', 'Matrix', 'Graphs'] },
    ],
  },
  gaming: {
    roleTitle: 'Just Gaming / Fun',
    weeks: [
      { week: 1, topics: ['Arrays & Hashing', 'Two Pointers', 'Stack'] },
      { week: 2, topics: ['Sliding Window', 'Binary Search', 'Linked Lists'] },
      { week: 3, topics: ['Trees', 'Graphs & BFS/DFS', 'Matrix'] },
      { week: 4, topics: ['Backtracking', 'Greedy', 'Heap'] },
      { week: 5, topics: ['Dynamic Programming', 'Graphs', 'Backtracking'] },
      { week: 6, topics: ['Dynamic Programming', 'Bit Manipulation', 'Graphs'] },
    ],
  },
};

import {
  INTEREST_AREAS,
  analyzeDreamCompany,
  authenticate,
  authenticateWithGoogleToken,
  buildLocalRoadmapProgress,
  claimDailyLoginXP,
  completeOnboarding,
  createDemoSession,
  deleteAccount,
  fetchXPHistory,
  formatSeconds,
  getDashboardData,
  getJobRecommendations,
  getJobSkillRecommendations,
  getRoadmapProgress,
  loadStoredSession,
  markRoadmapProblemSolved,
  recordGameEvent,
  recordProblemSolveXP,
  requestPasswordReset,
  signOut,
  toggleRoadmapProblem,
  updateSession,
  uploadResumeToAI,
  calculateXPProgress,
  calculateLevelFromXP,
  type AuthMode,
  type CompanyAnalysis,
  type DashboardSection,
  type ExperienceLevel,
  type InterestArea,
  type JobFilters,
  type ResumeInsights,
  type RoadmapProgress,
  type UserPreferences,
  type UserSession,
  type XPTransactionRecord,
} from './api';
import {
  fetchAptitudeCategories,
  fetchAptitudeTopics,
  startAptitudePracticeSession,
  saveAptitudeAnswer,
  submitAptitudePracticeSession,
  fetchUserAptitudeStats,
  type AptitudeCategory,
  type AptitudeCategoryKey,
  type AptitudeMode,
  type AptitudeDifficulty,
  type AptitudeTopicInfo,
  type AptitudeActiveSession,
  type AptitudeSessionResult,
  type AptitudeUserStats,
} from './aptitude';

function getLevelRankInfo(level: number): { title: string; tier: string; color: string; icon: string } {
  if (level >= 100) return { title: 'DevPath Legend (Max Level)', tier: 'legend', color: '#f59e0b', icon: 'fa-crown' };
  if (level >= 75) return { title: 'Diamond Architect', tier: 'diamond', color: '#06b6d4', icon: 'fa-gem' };
  if (level >= 50) return { title: 'Platinum Engineer', tier: 'platinum', color: '#a855f7', icon: 'fa-shield-halved' };
  if (level >= 25) return { title: 'Gold Builder', tier: 'gold', color: '#eab308', icon: 'fa-medal' };
  if (level >= 10) return { title: 'Silver Solver', tier: 'silver', color: '#94a3b8', icon: 'fa-award' };
  return { title: 'Bronze Novice', tier: 'bronze', color: '#d97706', icon: 'fa-certificate' };
}

function getXPActivityBadge(source: string): { label: string; icon: string; cssClass: string } {
  switch (source) {
    case 'DAILY_LOGIN':
      return { label: 'Daily Login', icon: 'fa-calendar-check', cssClass: 'login' };
    case 'STREAK_BONUS':
      return { label: '7-Day Streak Bonus', icon: 'fa-fire-flame-curved', cssClass: 'streak' };
    case 'REGULAR_PROBLEM':
      return { label: 'Problem Solved', icon: 'fa-code', cssClass: 'problem' };
    case 'DAILY_LEETCODE':
      return { label: 'Daily LeetCode', icon: 'fa-star', cssClass: 'daily' };
    case 'APTITUDE_SESSION':
      return { label: 'Aptitude Practice', icon: 'fa-brain', cssClass: 'aptitude' };
    default:
      return { label: source, icon: 'fa-bolt', cssClass: 'default' };
  }
}

declare global {
  interface Window {
    google?: any;
  }
}

interface Notice {
  tone: 'success' | 'error' | 'neutral';
  text: string;
}

interface AuthDraft {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

const DEFAULT_AUTH_DRAFT: AuthDraft = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
};

const DEFAULT_JOB_FILTERS: JobFilters = {
  remote: false,
  internship: false,
  fullTime: false,
  experienceLevel: 'all',
};

const SECTION_META: Array<{ id: DashboardSection; label: string; icon: string }> = [
  { id: 'overview', label: 'Overview', icon: 'fa-gauge-high' },
  { id: 'aptitude', label: 'Aptitude', icon: 'fa-brain' },
  { id: 'game', label: 'DSA Game', icon: 'fa-gamepad' },
  { id: 'roadmap', label: 'Roadmap', icon: 'fa-route' },
  { id: 'jobs', label: 'Jobs', icon: 'fa-briefcase' },
  { id: 'companies', label: 'Dream Co.', icon: 'fa-building-columns' },
  { id: 'profile', label: 'Profile', icon: 'fa-user-astronaut' },
];

class DevPathApp {
  private root: HTMLElement;
  private session: UserSession | null;
  private view: 'landing' | 'auth' | 'app' | 'onboarding';
  private authMode: AuthMode | 'forgot';
  private authDraft: AuthDraft;
  private notice: Notice | null;
  private showDeleteModal: boolean;
  private pending: boolean;
  private activeSection: DashboardSection;
  private resumeDraft: ResumeInsights | null;
  private jobFilters: JobFilters;
  private companyDraft: string;
  private companyAnalysis: CompanyAnalysis | null;
  private dsaGame: DsaGame | null;
  private roadmapProgress: RoadmapProgress | null;
  private selectedRoadmapWeek: number;
  private pendingGameSlug: string | null;
  private googleInitialized = false;
  private isRoadmapLoading = false;
  private xpHistory: XPTransactionRecord[] = [];
  private isXPHistoryLoading = false;
  private levelUpCelebration: { level: number; levelsGained: number } | null = null;
  private activeXPToasts: Array<{ id: number; text: string; xp: number; icon: string }> = [];
  private nextToastId = 1;

  // Aptitude Practice State
  private aptitudeCategories: AptitudeCategory[] = [];
  private aptitudeUserStats: AptitudeUserStats | null = null;
  private isAptitudeLoading = false;
  private aptitudeView: 'hub' | 'quiz' | 'result' | 'review' = 'hub';
  private aptitudeModalCategory: AptitudeCategoryKey | null = null;
  private aptitudeSelectedMode: AptitudeMode = 'mixed';
  private aptitudeSelectedTopic: string = '';
  private aptitudeSelectedDifficulty: AptitudeDifficulty = 'mixed';
  private aptitudeEnableTimer: boolean = false;
  private aptitudeCategoryTopics: Record<AptitudeCategoryKey, AptitudeTopicInfo[]> = {
    quantitative: [],
    logical: [],
    verbal: [],
  };
  private activeAptitudeSession: AptitudeActiveSession | null = null;
  private aptitudeCurrentQuestionIndex: number = 0;
  private aptitudeAnswers: Record<number, string> = {};
  private aptitudeTimerSecondsRemaining: number = 600;
  private aptitudeTimerInterval: number | null = null;
  private aptitudeSessionResult: AptitudeSessionResult | null = null;
  private aptitudeReviewData: AptitudeSessionResult | null = null;
  private aptitudeErrorMessage: string | null = null;
  private isAptitudeSubmitting: boolean = false;

  constructor(root: HTMLElement) {
    this.root = root;
    this.session = loadStoredSession();
    this.view = this.session ? (this.session.onboardingComplete ? 'app' : 'onboarding') : 'landing';
    this.authMode = this.session ? 'login' : 'register';
    this.authDraft = { ...DEFAULT_AUTH_DRAFT, email: this.session?.email ?? '' };
    this.notice = this.session ? { tone: 'neutral', text: 'Persistent session restored.' } : null;
    this.pending = false;
    this.activeSection = 'overview';
    this.resumeDraft = null;
    this.jobFilters = { ...DEFAULT_JOB_FILTERS };
    this.companyDraft = this.session?.preferences.dreamCompanies[0] ?? 'Google';
    this.companyAnalysis = this.session ? analyzeDreamCompany(this.session, this.companyDraft) : null;
    this.dsaGame = null;
    this.roadmapProgress = this.session ? buildLocalRoadmapProgress(this.session.preferences.interestArea, this.session.id) : null;
    this.selectedRoadmapWeek = 1;
    this.pendingGameSlug = null;
    this.showDeleteModal = false;
    this.render();
    if (this.session) {
      void this.checkDailyLoginXP();
    }
  }

  private playProblemInGame(slug: string) {
    if (!slug) return;
    const cleanSlug = slug.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    this.pendingGameSlug = cleanSlug;
    this.destroyGame();
    this.activeSection = 'game';
    this.notice = { tone: 'neutral', text: `Loaded "${cleanSlug.replace(/-/g, ' ')}" in DSA Game` };
    this.render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  private render() {
    this.destroyGame();
    if (this.view === 'landing') {
      this.root.innerHTML = renderLandingPage(this.session);
    } else if (this.view === 'auth') {
      this.root.innerHTML = this.renderAuthView();
    } else if (this.view === 'onboarding') {
      this.root.innerHTML = this.session ? this.renderOnboardingView(this.session) : this.renderAuthView();
    } else {
      this.root.innerHTML = this.session ? this.renderAppView(this.session) : this.renderAuthView();
    }
    this.attachEvents();
    if (this.view === 'app') {
      if (this.activeSection === 'roadmap' && !this.roadmapProgress) {
        void this.loadRoadmapData();
      }
      if (this.activeSection === 'game') {
        const slugToPlay = this.pendingGameSlug;
        this.pendingGameSlug = null;
        this.mountGame(slugToPlay ?? undefined);
      }
    }
  }

  private renderAuthView(): string {
    const isRegister = this.authMode === 'register';
    const isForgot = this.authMode === 'forgot';

    return `
      <main class="auth-page">
        <section class="auth-hero">
          <div class="brand-mark"><i class="fas fa-code"></i></div>
          <p class="eyebrow">DevPath Secure Access</p>
          <h1>Code, compete, and grow from one personalized cockpit.</h1>
          <p class="hero-copy">
            Sign in to unlock onboarding, resume intelligence, DSA Blocks analytics, job matches, and dream-company readiness.
          </p>
          <div class="hero-metrics">
            <span><strong>JWT</strong> protected APIs</span>
            <span><strong>AI-ready</strong> recommendations</span>
            <span><strong>Game</strong> analytics sync</span>
          </div>
        </section>

        <section class="auth-card">
          ${this.renderNotice()}
          <div class="auth-tabs" role="tablist" aria-label="Authentication modes">
            ${this.renderAuthTab('login', 'Login')}
            ${this.renderAuthTab('register', 'Register')}
            ${this.renderAuthTab('forgot', 'Reset')}
          </div>

          <div class="auth-card__head">
            <p class="eyebrow">${isForgot ? 'Account recovery' : isRegister ? 'New pilot' : 'Returning pilot'}</p>
            <h2>${isForgot ? 'Reset your password' : isRegister ? 'Create your DevPath account' : 'Welcome back'}</h2>
          </div>

          <form id="authForm" class="form-stack">
            ${
              isRegister
                ? this.renderField('Full name', 'name', 'text', 'Ada Lovelace', this.authDraft.name, 'name')
                : ''
            }
            ${this.renderField('Email', 'email', 'email', 'you@example.com', this.authDraft.email, 'email')}
            ${
              isForgot
                ? ''
                : `
                  ${this.renderField('Password', 'password', 'password', 'Minimum 6 characters', this.authDraft.password, isRegister ? 'new-password' : 'current-password')}
                  ${
                    isRegister
                      ? this.renderField('Confirm password', 'confirmPassword', 'password', 'Repeat password', this.authDraft.confirmPassword, 'new-password')
                      : ''
                  }
                `
            }
            <button class="btn btn-primary" type="submit" ${this.pending ? 'disabled' : ''}>
              <i class="fas ${this.pending ? 'fa-spinner fa-spin' : isForgot ? 'fa-paper-plane' : 'fa-right-to-bracket'}"></i>
              ${this.pending ? 'Working...' : isForgot ? 'Send reset link' : isRegister ? 'Create account' : 'Login'}
            </button>
          </form>

          <div class="auth-divider"><span>or</span></div>
          <div class="auth-actions">
            <button class="btn" type="button" id="googleAuth">
              <i class="fab fa-google"></i>
              Continue with Google
            </button>
            <button class="btn" type="button" id="demoLogin">
              <i class="fas fa-bolt"></i>
              Demo dashboard
            </button>
          </div>
        </section>
      </main>
    `;
  }

  private renderOnboardingView(session: UserSession): string {
    const preferences = session.preferences;

    return `
      <main class="onboarding-page">
        <section class="onboarding-panel">
          ${this.renderNotice()}
          <div class="panel-heading">
            <p class="eyebrow">First login setup</p>
            <h1>Personalize your DevPath system.</h1>
            <p>Choose your target area, current level, and optionally upload a resume so recommendations start with real context.</p>
          </div>

          <form id="onboardingForm" class="form-stack">
            <div class="field-group">
              <span class="field-label">Interest area</span>
              <div class="interest-grid">
                ${INTEREST_AREAS.map((track) => this.renderInterestOption(track.id, track.name, track.kicker, preferences.interestArea)).join('')}
              </div>
            </div>

            <div class="field-grid">
              <label class="field-group">
                <span class="field-label">Experience level</span>
                <select class="field-input" name="experienceLevel">
                  ${this.renderLevelOptions(preferences.experienceLevel)}
                </select>
              </label>
              <label class="field-group">
                <span class="field-label">Weekly learning hours</span>
                <input class="field-input" type="number" min="1" max="40" name="weeklyHours" value="${preferences.weeklyHours}" />
              </label>
            </div>

            <label class="field-group">
              <span class="field-label">Goal</span>
              <textarea class="field-input field-textarea" name="goal" rows="3">${this.escapeHtml(preferences.goal)}</textarea>
            </label>

            <label class="upload-zone">
              <input type="file" id="resumeUpload" accept=".pdf,.doc,.docx,.txt" />
              <i class="fas fa-file-arrow-up"></i>
              <span>${this.resumeDraft?.fileName ? this.escapeHtml(this.resumeDraft.fileName) : 'Upload resume PDF/DOC/TXT'}</span>
              <small>Text-based files produce the strongest skill extraction.</small>
            </label>

            ${this.resumeDraft ? this.renderResumeInsightCard(this.resumeDraft) : ''}

            <button class="btn btn-primary" type="submit">
              <i class="fas fa-wand-magic-sparkles"></i>
              Launch dashboard
            </button>
          </form>
        </section>
      </main>
    `;
  }

  private renderAppView(session: UserSession): string {
    const dashboard = getDashboardData(session);

    return `
      <main class="dashboard-shell">
        <aside class="sidebar">
          <div class="sidebar-brand">
            <span class="brand-mark brand-mark--small"><i class="fas fa-code"></i></span>
            <div>
              <strong>DevPath</strong>
              <small>${this.escapeHtml(dashboard.track.kicker)}</small>
            </div>
          </div>

          <nav class="sidebar-nav" aria-label="Dashboard sections">
            ${SECTION_META.map(
              (section) => `
                <button class="nav-item ${this.activeSection === section.id ? 'is-active' : ''}" type="button" data-section="${section.id}">
                  <i class="fas ${section.icon}"></i>
                  <span>${section.label}</span>
                </button>
              `,
            ).join('')}
          </nav>

          <div class="sidebar-profile">
            <img src="${this.escapeAttribute(session.avatarUrl || `https://api.dicebear.com/8.x/shapes/svg?seed=${encodeURIComponent(session.email)}`)}" alt="" />
            <div>
              <strong>${this.escapeHtml(session.name)}</strong>
              <small>${this.escapeHtml(session.preferences.experienceLevel)}</small>
            </div>
          </div>
        </aside>

        <section class="dashboard-main">
          <header class="dashboard-topbar">
            <div>
              <p class="eyebrow">${this.escapeHtml(dashboard.track.name)}</p>
              <h1>${this.escapeHtml(this.sectionTitle(this.activeSection))}</h1>
            </div>
            <div class="topbar-actions">
              ${dashboard.aiPowered ? '<span class="status-pill status-pill--ai"><i class="fas fa-sparkles"></i> AI Powered</span>' : ''}
              <span class="status-pill"><i class="fas fa-circle"></i> ${session.source === 'remote' ? 'Backend synced' : 'Local secure fallback'}</span>
              <button class="icon-btn" type="button" id="signOutButton" aria-label="Logout" title="Logout">
                <i class="fas fa-right-from-bracket"></i>
              </button>
            </div>
          </header>

          ${this.renderNotice()}
          <div class="toast-stack">
            ${dashboard.notifications.map((item) => `<div class="mini-toast"><i class="fas fa-bell"></i>${this.escapeHtml(item)}</div>`).join('')}
          </div>
          ${this.renderActiveSection(session)}
        </section>
      </main>
      ${this.renderLevelUpModal()}
      ${this.renderXPToastContainer()}
    `;
  }

  private renderActiveSection(session: UserSession): string {
    if (this.activeSection === 'game') {
      return '<div id="dsaGameMount"></div>';
    }
    if (this.activeSection === 'aptitude') {
      return this.renderAptitudeSection(session);
    }
    if (this.activeSection === 'roadmap') {
      return this.renderRoadmapSection(session);
    }
    if (this.activeSection === 'jobs') {
      return this.renderJobsSection(session);
    }
    if (this.activeSection === 'companies') {
      return this.renderCompaniesSection(session);
    }
    if (this.activeSection === 'profile') {
      return this.renderProfileSection(session);
    }
    return this.renderOverviewSection(session);
  }

  private renderOverviewSection(session: UserSession): string {
    const dashboard = getDashboardData(session);
    const analytics = session.analytics;
    const xpProgress = session.xpProgress || calculateXPProgress(analytics.xp);
    const streak = session.streak || {
      currentStreak: analytics.streak || 0,
      longestStreak: analytics.streak || 0,
      lastLoginDate: null,
      claimedMilestones: [],
    };
    const rankInfo = getLevelRankInfo(xpProgress.currentLevel);

    return `
      <section class="overview-grid">
        <!-- 100-Level XP Progression & Gamification Cockpit -->
        <article class="glass-panel xp-progression-hud wide">
          <div class="xp-hud-header">
            <div class="xp-hud-level-badge xp-hud-level-badge--${rankInfo.tier}">
              <div class="xp-hud-level-number">${xpProgress.currentLevel}</div>
              <div class="xp-hud-level-tag">LEVEL</div>
            </div>
            <div class="xp-hud-title-wrap">
              <div class="xp-hud-sub">
                <span class="xp-hud-tier" style="color: ${rankInfo.color};"><i class="fas ${rankInfo.icon}"></i> ${rankInfo.title}</span>
                <span class="xp-hud-total">${xpProgress.currentXP.toLocaleString()} Total XP</span>
              </div>
              <h2 class="xp-hud-headline">
                ${xpProgress.isMaxLevel ? 'Maximum Level 100 Conquered!' : `Level ${xpProgress.currentLevel} Path`}
              </h2>
            </div>
            <div class="xp-hud-streak-widget">
              <div class="streak-flame"><i class="fas fa-fire"></i></div>
              <div>
                <div class="streak-count">${streak.currentStreak} Day Streak</div>
                <div class="streak-best">Best: ${streak.longestStreak} days</div>
              </div>
            </div>
          </div>

          <!-- XP Progress Bar -->
          <div class="xp-progress-bar-container">
            <div class="xp-progress-bar-track">
              <div class="xp-progress-bar-fill" style="width: ${xpProgress.percentage}%;">
                <span class="xp-progress-bar-shine"></span>
              </div>
            </div>
            <div class="xp-progress-bar-meta">
              <span>
                ${xpProgress.isMaxLevel
                  ? 'Max Level Cap (143,274+ XP)'
                  : `${xpProgress.xpIntoLevel.toLocaleString()} / ${(xpProgress.xpForNextLevel - xpProgress.xpForCurrentLevel).toLocaleString()} XP`}
              </span>
              <span class="xp-progress-percentage">${xpProgress.percentage}%</span>
              <span>
                ${xpProgress.isMaxLevel
                  ? 'All 100 Levels Conquered'
                  : `${xpProgress.xpRemaining.toLocaleString()} XP to Level ${xpProgress.currentLevel + 1}`}
              </span>
            </div>
          </div>

          <!-- 7-Day Streak Pills -->
          <div class="xp-streak-row">
            <div class="xp-streak-days">
              ${[1, 2, 3, 4, 5, 6, 7].map((day) => {
                const cycleDay = streak.currentStreak > 0 ? ((streak.currentStreak - 1) % 7) + 1 : 0;
                const isClaimed = streak.currentStreak > 0 && day <= cycleDay;
                const isMilestoneDay = day === 7;
                return `
                  <div class="streak-pill ${isClaimed ? 'is-claimed' : ''} ${isMilestoneDay ? 'is-milestone' : ''}">
                    <span class="streak-pill-day">Day ${day}</span>
                    <span class="streak-pill-status">
                      ${isClaimed ? '<i class="fas fa-check"></i>' : (isMilestoneDay ? '<i class="fas fa-gift"></i>' : '<i class="fas fa-circle"></i>')}
                    </span>
                    <span class="streak-pill-reward">${isMilestoneDay ? '+500 XP' : '+50 XP'}</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- XP Sources Reference -->
          <div class="xp-sources-strip">
            <div class="xp-source-chip"><i class="fas fa-calendar-day" style="color: #3b82f6;"></i> Daily Login: <strong>+50 XP</strong></div>
            <div class="xp-source-chip"><i class="fas fa-fire-flame-curved" style="color: #f59e0b;"></i> 7-Day Streak: <strong>+500 XP</strong></div>
            <div class="xp-source-chip"><i class="fas fa-code" style="color: #10b981;"></i> Problem Solved: <strong>+50 XP</strong></div>
            <div class="xp-source-chip"><i class="fas fa-star" style="color: #a855f7;"></i> Daily LeetCode: <strong>+100 XP</strong></div>
            <div class="xp-source-chip"><i class="fas fa-brain" style="color: #06b6d4;"></i> Aptitude Practice: <strong>+5 XP / correct</strong></div>
          </div>
        </article>

        <article class="hero-panel">
          <div>
            <p class="eyebrow">Industry readiness</p>
            <h2>You are ${dashboard.readiness}% ready for a ${this.escapeHtml(dashboard.track.roleTarget)}.</h2>
            <p>${this.escapeHtml(dashboard.track.summary)}</p>
          </div>
          <div class="readiness-ring" style="--value:${dashboard.readiness}">
            <span>${dashboard.readiness}%</span>
          </div>
        </article>

        ${this.renderStatCard('Skill Score', `${dashboard.skillScore}/100`, 'Profile, resume, and game signal', 'fa-chart-simple')}
        ${this.renderStatCard('DevPath Level', `Lvl ${xpProgress.currentLevel}`, `${xpProgress.currentXP.toLocaleString()} XP total`, 'fa-bolt')}
        ${this.renderStatCard('Accuracy', `${analytics.accuracy}%`, `${analytics.solvedCount} solved sessions`, 'fa-crosshairs')}
        ${this.renderStatCard('Speed', formatSeconds(analytics.averageSpeedSeconds), 'Average solving speed', 'fa-stopwatch')}

        <article class="glass-panel chart-panel">
          <div class="panel-heading compact">
            <p class="eyebrow">Skill growth</p>
            <h2>Recent runs</h2>
          </div>
          <div class="bar-chart">
            ${analytics.growth.map((point) => `<span style="height:${Math.max(8, point.value)}%" title="${this.escapeAttribute(`${point.label}: ${point.value}%`)}"></span>`).join('')}
          </div>
        </article>

        <article class="glass-panel">
          <div class="panel-heading compact">
            <p class="eyebrow">Achievements</p>
            <h2>Badges</h2>
          </div>
          <div class="badge-grid">
            ${analytics.achievements.map(
              (badge) => `
                <div class="achievement ${badge.unlocked ? 'is-unlocked' : ''}">
                  <i class="fas ${badge.unlocked ? 'fa-trophy' : 'fa-lock'}"></i>
                  <strong>${this.escapeHtml(badge.title)}</strong>
                  <small>${this.escapeHtml(badge.detail)}</small>
                </div>
              `,
            ).join('')}
          </div>
        </article>

        <article class="glass-panel">
          <div class="panel-heading compact">
            <p class="eyebrow">AI skill analysis</p>
            <h2>Gap signals</h2>
          </div>
          <div class="pill-list">
            ${dashboard.weakAreas.map((area) => `<span>${this.escapeHtml(area)}</span>`).join('')}
          </div>
        </article>

        <!-- Placement & Technical Prep Aptitude Quick-Launch Widget -->
        <article class="aptitude-overview-widget glass-panel">
          <div>
            <p class="eyebrow" style="color: #818cf8;"><i class="fas fa-brain"></i> Placement & Technical Prep</p>
            <h2>Master Quantitative, Logical & Verbal Aptitude</h2>
            <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 0.75rem; max-width: 600px;">
              Practice 10-question MCQ sets extracted from verified assessment banks. Earn <strong>+5 XP</strong> per correct answer (up to +50 XP/set).
            </p>
            <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
              <span class="status-pill"><i class="fas fa-calculator" style="color: #3b82f6;"></i> 100 Quant MCQs</span>
              <span class="status-pill"><i class="fas fa-brain" style="color: #f59e0b;"></i> 100 Logical MCQs</span>
              <span class="status-pill"><i class="fas fa-spell-check" style="color: #10b981;"></i> 100 Verbal MCQs</span>
            </div>
          </div>
          <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 0.75rem;">
            <button class="btn btn-primary" type="button" id="overviewAptitudeCta">
              <i class="fas fa-play"></i> Start Aptitude Practice
            </button>
            <small style="color: var(--text-muted); font-size: 0.75rem;">300+ Verified Questions Available</small>
          </div>
        </article>
      </section>
    `;
  }

  private renderRoadmapSection(session: UserSession): string {
    const dashboard = getDashboardData(session);
    const roadmap = this.roadmapProgress ?? this.buildLocalRoadmap(session);
    const selectedWeek = roadmap.weeks.find((week) => week.week === this.selectedRoadmapWeek) ?? roadmap.weeks[0];
    const completionPercent = roadmap.completionPercent ?? Math.round((roadmap.solvedCount / Math.max(roadmap.totalProblems, 1)) * 100);
    const suggestions = roadmap.suggestions?.length ? roadmap.suggestions : dashboard.nextObjectives;
    const roleKey = session.preferences.interestArea;
    const roleVisual = ROLE_ROADMAP_VISUAL[roleKey] ?? ROLE_ROADMAP_VISUAL.frontend;

    const solvedPerWeek = roadmap.weeks.map((w) => ({
      week: w.week,
      solved: w.problems.filter((p) => p.solved).length,
      total: w.problems.length,
    }));

    return `
      <section class="roadmap-shell">

        <!-- ── Role Visual Roadmap ─────────────────────────────── -->
        <article class="glass-panel role-roadmap-visual">
          <div class="panel-heading compact">
            <p class="eyebrow">Your 6-Week Path</p>
            <h2><i class="fas fa-route"></i> ${this.escapeHtml(roleVisual.roleTitle)} Roadmap</h2>
          </div>
          <div class="role-roadmap-timeline">
            ${roleVisual.weeks.map((w, i) => {
              const weekStats = solvedPerWeek.find((s) => s.week === w.week);
              const isComplete = weekStats ? weekStats.solved === weekStats.total && weekStats.total > 0 : false;
              const isCurrent = w.week === this.selectedRoadmapWeek;
              return `
                <div class="role-roadmap-node ${isComplete ? 'is-complete' : ''} ${isCurrent ? 'is-current' : ''}" data-roadmap-week="${w.week}" style="cursor:pointer;">
                  <div class="role-roadmap-week-badge">
                    ${isComplete ? '<i class="fas fa-check"></i>' : `W${w.week}`}
                  </div>
                  <div class="role-roadmap-topics">
                    ${w.topics.map((t) => `<span class="topic-chip">${this.escapeHtml(t)}</span>`).join('')}
                  </div>
                  ${weekStats ? `<div class="role-roadmap-progress-mini"><span style="width:${weekStats.total ? Math.round((weekStats.solved / weekStats.total) * 100) : 0}%"></span></div>` : ''}
                </div>
                ${i < roleVisual.weeks.length - 1 ? '<div class="role-roadmap-connector"><div class="connector-line"></div></div>' : ''}
              `;
            }).join('')}
          </div>
        </article>

        <!-- ── Progress Summary ───────────────────────────────── -->
        <article class="glass-panel roadmap-summary">
          <div class="panel-heading compact">
            <p class="eyebrow">Interactive roadmap</p>
            <h2>${this.escapeHtml(dashboard.track.name)}</h2>
          </div>
          <div class="roadmap-progress-row">
            <div class="readiness-ring roadmap-ring" style="--value:${completionPercent}">
              <span>${completionPercent}%</span>
            </div>
            <div class="roadmap-summary__meta">
              <div><strong>${roadmap.solvedCount}</strong><span>problems solved</span></div>
              <div><strong>${roadmap.streak}</strong><span>day streak</span></div>
              <div><strong>${roadmap.bestStreak}</strong><span>best streak</span></div>
              <div><strong>${roadmap.totalProblems}</strong><span>total problems</span></div>
            </div>
          </div>
          <div class="task-list roadmap-suggestions">
            ${suggestions.slice(0, 3).map((item) => `<label><input type="checkbox" checked /> <span>${this.escapeHtml(item)}</span></label>`).join('')}
          </div>
        </article>

        <!-- ── Weekly Timetable ───────────────────────────────── -->
        <article class="glass-panel roadmap-weeks">
          <div class="panel-heading compact">
            <p class="eyebrow">Six week plan</p>
            <h2>Weekly Timetable</h2>
          </div>
          <div class="roadmap-tabs">
            ${roadmap.weeks.map((week) => {
              const ws = solvedPerWeek.find((s) => s.week === week.week);
              const pct = ws && ws.total > 0 ? Math.round((ws.solved / ws.total) * 100) : 0;
              return `
                <button
                  type="button"
                  class="roadmap-tab ${week.week === (selectedWeek?.week ?? 1) ? 'is-active' : ''}"
                  data-roadmap-week="${week.week}"
                >
                  <span>Week ${week.week}</span>
                  <small>${this.escapeHtml(week.focus || week.title)}</small>
                  ${pct === 100 ? '<i class="fas fa-check-circle" style="color:var(--accent)"></i>' : pct > 0 ? `<span class="tab-progress-pill">${pct}%</span>` : ''}
                </button>
              `;
            }).join('')}
          </div>

          <div class="roadmap-week-card">
            <div class="panel-heading compact">
              <p class="eyebrow">Focus topics</p>
              <h3>${this.escapeHtml(selectedWeek?.focus || selectedWeek?.title || 'Week practice')}</h3>
            </div>

            <!-- Problem table -->
            <div class="roadmap-table">
              <div class="roadmap-table__head">
                <span>Problem</span>
                <span>Topic</span>
                <span>Difficulty</span>
                <span>Actions</span>
              </div>
              ${(selectedWeek?.problems ?? []).map((problem) => `
                <div class="roadmap-table__row ${problem.solved ? 'is-solved' : ''}">
                  <span class="roadmap-problem-title">
                    ${problem.solved ? '<i class="fas fa-check-circle" style="color:var(--accent);font-size:0.85em;margin-right:0.35rem;"></i>' : ''}
                    <a
                      class="roadmap-problem-link"
                      href="${this.escapeAttribute(problem.leetcodeUrl || (problem.slug ? `https://leetcode.com/problems/${problem.slug}/` : 'https://leetcode.com'))}"
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open &quot;${this.escapeAttribute(problem.title)}&quot; on LeetCode"
                    >
                      <span class="roadmap-problem-link__title">${this.escapeHtml(problem.title)}</span>
                      <i class="fas fa-external-link-alt roadmap-problem-link__icon"></i>
                    </a>
                  </span>
                  <span><span class="topic-chip topic-chip--small">${this.escapeHtml(problem.topic)}</span></span>
                  <span><span class="difficulty difficulty--${problem.difficulty.toLowerCase()}">${this.escapeHtml(problem.difficulty)}</span></span>
                  <span class="roadmap-actions">
                    <button
                      class="btn-play"
                      type="button"
                      data-play-problem="${this.escapeAttribute(problem.slug)}"
                      title="Play this problem in DSA Game"
                    >
                      <i class="fas fa-play"></i> Play
                    </button>
                    <label class="roadmap-toggle">
                      <input
                        type="checkbox"
                        data-problem-toggle
                        data-week="${selectedWeek?.week ?? 1}"
                        data-problem-id="${this.escapeAttribute(problem.id)}"
                        ${problem.solved ? 'checked' : ''}
                      />
                      <span>${problem.solved ? 'Done' : 'Mark done'}</span>
                    </label>
                  </span>
                </div>
              `).join('')}
            </div>
          </div>
        </article>

        <!-- ── AI Interview Weekly Slot ───────────────────────── -->
        <article class="glass-panel ai-interview-card">
          <div class="ai-interview-card__glow"></div>
          <div class="ai-interview-card__body">
            <div class="ai-interview-icon">
              <i class="fas fa-robot"></i>
            </div>
            <div class="ai-interview-content">
              <div class="panel-heading compact">
                <p class="eyebrow">Weekly Slot</p>
                <h3>AI Mock Interview</h3>
              </div>
              <p>Sharpen your communication and problem-solving with an AI interviewer. Schedule at least <strong>one session per week</strong> alongside your roadmap practice for maximum interview readiness.</p>
              <div class="ai-interview-tags">
                <span><i class="fas fa-clock"></i> ~30 min</span>
                <span><i class="fas fa-comments"></i> Conversational AI</span>
                <span><i class="fas fa-chart-line"></i> Instant feedback</span>
              </div>
            </div>
            <div class="ai-interview-cta">
              <a
                class="btn btn-primary ai-interview-btn"
                href="https://www.aceinterview.in/"
                target="_blank"
                rel="noreferrer"
                id="aiInterviewLaunchBtn"
              >
                <i class="fas fa-rocket"></i>
                Launch AI Interview
              </a>
              <small>Opens aceinterview.in in a new tab</small>
            </div>
          </div>
        </article>

      </section>
    `;
  }

  private renderJobsSection(session: UserSession): string {
    const jobs = getJobRecommendations(session, this.jobFilters);
    const skillRecommendations = getJobSkillRecommendations(session, jobs);

    return `
      <section class="content-grid">
        <article class="glass-panel wide">
          <form id="jobFilterForm" class="filter-row">
            ${this.renderCheckbox('remote', 'Remote', this.jobFilters.remote)}
            ${this.renderCheckbox('internship', 'Internship', this.jobFilters.internship)}
            ${this.renderCheckbox('fullTime', 'Full-time', this.jobFilters.fullTime)}
            <select class="field-input compact-input" name="experienceLevel">
              <option value="all" ${this.jobFilters.experienceLevel === 'all' ? 'selected' : ''}>All levels</option>
              ${this.renderFilterLevelOptions(this.jobFilters.experienceLevel)}
            </select>
            <button class="btn" type="submit"><i class="fas fa-filter"></i>Apply</button>
          </form>
        </article>
        <article class="glass-panel wide">
          <div class="panel-heading compact">
            <p class="eyebrow">Learn skills from job requirements</p>
            <h2>Recommended new skills</h2>
          </div>
          <div class="skill-recommendation-grid">
            ${
              skillRecommendations.length
                ? skillRecommendations.map((skill) => this.renderSkillRecommendation(skill.skill, skill.priority, skill.reason, skill.sourceJobs, skill.learningPath, skill.projectIdea, skill.challenge)).join('')
                : '<p class="muted-copy">Your current resume skills already cover the visible job requirements. Upload a richer resume or widen filters for more skill gaps.</p>'
            }
          </div>
        </article>
        <div class="job-grid wide">
          ${jobs.map(
            (job) => `
              <article class="job-card">
                <div>
                  <p class="eyebrow">${job.type} ${job.remote ? '| Remote' : '| On-site'}</p>
                  <h2>${this.escapeHtml(job.title)}</h2>
                  <p>${this.escapeHtml(job.company)} - ${this.escapeHtml(job.salaryRange)}</p>
                </div>
                <div class="match-meter"><span style="width:${job.matchPercentage}%"></span></div>
                <strong>${job.matchPercentage}% match</strong>
                <div class="pill-list">${job.requiredSkills.map((skill) => `<span>${this.escapeHtml(skill)}</span>`).join('')}</div>
                <a class="btn btn-primary" href="${this.escapeAttribute(job.applyLink)}" target="_blank" rel="noreferrer">
                  <i class="fas fa-arrow-up-right-from-square"></i>Apply
                </a>
              </article>
            `,
          ).join('')}
        </div>
      </section>
    `;
  }

  private renderCompaniesSection(session: UserSession): string {
    const analysis = this.companyAnalysis ?? analyzeDreamCompany(session, this.companyDraft);

    return `
      <section class="content-grid two-up">
        <article class="glass-panel">
          <form id="companyForm" class="form-stack">
            <label class="field-group">
              <span class="field-label">Dream company</span>
              <input class="field-input" name="company" value="${this.escapeAttribute(this.companyDraft)}" placeholder="Google, Microsoft, Amazon, OpenAI..." />
            </label>
            <button class="btn btn-primary" type="submit"><i class="fas fa-magnifying-glass-chart"></i>Analyze</button>
          </form>
        </article>

        <article class="hero-panel">
          <div>
            <p class="eyebrow">${this.escapeHtml(analysis.company)}</p>
            <h2>${this.escapeHtml(analysis.matchSummary)}</h2>
          </div>
          <div class="readiness-ring" style="--value:${analysis.probability}">
            <span>${analysis.probability}%</span>
          </div>
        </article>

        ${this.renderAnalysisList('Areas lacking', analysis.lacking, 'fa-triangle-exclamation')}
        ${this.renderAnalysisList('Improvement plan', analysis.improvementPlan, 'fa-list-check')}
        ${this.renderAnalysisList('Learning path', analysis.learningPath, 'fa-route')}
        ${this.renderAnalysisList('Mock prep', analysis.mockPrep, 'fa-comments')}
      </section>
    `;
  }

  private renderProfileSection(session: UserSession): string {
    return `
      <section class="content-grid two-up">
        <article class="glass-panel">
          <div class="profile-card">
            <img src="${this.escapeAttribute(session.avatarUrl || `https://api.dicebear.com/8.x/shapes/svg?seed=${encodeURIComponent(session.email)}`)}" alt="" />
            <div>
              <p class="eyebrow">User profile</p>
              <h2>${this.escapeHtml(session.name)}</h2>
              <p>${this.escapeHtml(session.email)}</p>
            </div>
          </div>
          <dl class="profile-list">
            <div><dt>Interest</dt><dd>${this.escapeHtml(getDashboardData(session).track.name)}</dd></div>
            <div><dt>Experience</dt><dd>${this.escapeHtml(session.preferences.experienceLevel)}</dd></div>
            <div><dt>Weekly hours</dt><dd>${session.preferences.weeklyHours}</dd></div>
            <div><dt>Skill score</dt><dd>${getDashboardData(session).skillScore}/100</dd></div>
          </dl>
        </article>

        <article class="glass-panel">
          <div class="panel-heading compact">
            <p class="eyebrow">Resume insights</p>
            <h2>${session.resumeInsights.fileName ? this.escapeHtml(session.resumeInsights.fileName) : 'No resume yet'}</h2>
          </div>
          ${this.renderResumeInsightCard(session.resumeInsights)}
          <label class="upload-zone upload-zone--compact">
            <input type="file" id="resumeUpload" accept=".pdf,.doc,.docx,.txt" />
            <i class="fas fa-file-arrow-up"></i>
            <span>Replace resume</span>
          </label>
          <div style="margin-top: 2rem; border-top: 1px solid var(--border); padding-top: 1rem;">
            <p class="eyebrow" style="color: var(--text-danger); margin-bottom: 0.5rem;">Danger Zone</p>
            <p style="font-size: 0.875rem; color: var(--text-muted); margin-bottom: 1rem;">Permanently delete your account, roadmap progress, and AI resume insights. This action cannot be undone.</p>
            <button class="btn btn-danger" type="button" id="openDeleteModalBtn">
              <i class="fas fa-trash-can"></i>
              Delete Account
            </button>
          </div>
        </article>
      </section>

      <!-- XP Progression & Audit History -->
      <article class="glass-panel" style="margin-top: 1.5rem;">
        <div class="panel-heading compact" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem;">
          <div>
            <p class="eyebrow"><i class="fas fa-bolt" style="color: #6366f1;"></i> 100-Level Progression</p>
            <h2>XP History & Level 100 Progression</h2>
          </div>
          <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center;">
            <span class="chip"><i class="fas fa-shield-halved" style="color: ${getLevelRankInfo(session.xpProgress?.currentLevel || calculateLevelFromXP(session.analytics.xp)).color};"></i> Level ${session.xpProgress?.currentLevel || calculateLevelFromXP(session.analytics.xp)} / 100</span>
            <span class="chip"><i class="fas fa-bolt" style="color: #6366f1;"></i> ${session.analytics.xp.toLocaleString()} XP</span>
            <span class="chip"><i class="fas fa-fire" style="color: #f59e0b;"></i> ${session.streak?.currentStreak || session.analytics.streak} Streak</span>
            <button class="btn btn-ghost btn-sm" id="refreshXPHistoryBtn" type="button" title="Refresh history"><i class="fas fa-rotate"></i></button>
          </div>
        </div>

        <div style="margin: 1rem 0;">
          <div class="xp-progress-bar-container">
            <div class="xp-progress-bar-track">
              <div class="xp-progress-bar-fill" style="width: ${(session.xpProgress || calculateXPProgress(session.analytics.xp)).percentage}%;"></div>
            </div>
            <div class="xp-progress-bar-meta">
              <span>Level ${(session.xpProgress || calculateXPProgress(session.analytics.xp)).currentLevel} (${getLevelRankInfo((session.xpProgress || calculateXPProgress(session.analytics.xp)).currentLevel).title})</span>
              <span class="xp-progress-percentage">${(session.xpProgress || calculateXPProgress(session.analytics.xp)).percentage}%</span>
              <span>${(session.xpProgress || calculateXPProgress(session.analytics.xp)).isMaxLevel ? 'Max Cap Reached' : `${(session.xpProgress || calculateXPProgress(session.analytics.xp)).xpRemaining.toLocaleString()} XP to Level ${(session.xpProgress || calculateXPProgress(session.analytics.xp)).currentLevel + 1}`}</span>
            </div>
          </div>
        </div>

        <div class="xp-audit-container">
          ${this.renderXPAuditTable()}
        </div>
      </article>

      <!-- DSA Solved Questions & Practice History -->
      <article class="glass-panel" style="margin-top: 1.5rem;">
        <div class="panel-heading compact" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem;">
          <div>
            <p class="eyebrow"><i class="fas fa-code" style="color: var(--accent);"></i> DSA Blocks Cockpit</p>
            <h2>Solved Questions & Practice History</h2>
          </div>
          <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center;">
            <span class="chip"><i class="fas fa-check-circle" style="color: var(--accent);"></i> ${session.analytics.solvedCount} Solved</span>
            <span class="chip"><i class="fas fa-fire" style="color: #f59e0b;"></i> ${session.analytics.streak} Streak</span>
            <span class="chip"><i class="fas fa-bolt" style="color: #6366f1;"></i> ${session.analytics.xp} XP</span>
            <span class="chip"><i class="fas fa-bullseye" style="color: var(--accent);"></i> ${session.analytics.accuracy}% Acc</span>
          </div>
        </div>

        ${session.analytics.attempts.length === 0 ? `
          <div style="text-align: center; padding: 2.5rem 1rem; color: var(--text-muted);">
            <div style="font-size: 2.5rem; margin-bottom: 0.75rem; opacity: 0.4;"><i class="fas fa-puzzle-piece"></i></div>
            <h3 style="margin-bottom: 0.5rem; color: var(--text-heading);">No questions solved yet</h3>
            <p style="max-width: 440px; margin: 0 auto 1.25rem;">Assemble DSA code blocks in order to practice algorithmic thinking. Solved questions will automatically sync to your profile and roadmap progress.</p>
            <div style="display: flex; gap: 0.75rem; justify-content: center;">
              <button class="btn btn-primary" type="button" data-section="roadmap"><i class="fas fa-map"></i> View Roadmap</button>
              <button class="btn btn-ghost" type="button" data-section="game"><i class="fas fa-gamepad"></i> Open DSA Game</button>
            </div>
          </div>
        ` : `
          <div class="roadmap-table-wrapper" style="margin-top: 1rem;">
            <div class="roadmap-table">
              <div class="roadmap-table__head" style="grid-template-columns: 2fr 1fr 1fr 1fr 1.2fr 1fr;">
                <span>Problem</span>
                <span>Difficulty</span>
                <span>Accuracy</span>
                <span>Speed</span>
                <span>Date</span>
                <span style="text-align: right;">Action</span>
              </div>
              ${session.analytics.attempts.map((attempt) => {
                const dateStr = attempt.createdAt ? new Date(attempt.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Recent';
                const isPassed = attempt.completed || attempt.accuracy === 100;
                return `
                  <div class="roadmap-table__row ${isPassed ? 'is-solved' : ''}" style="grid-template-columns: 2fr 1fr 1fr 1fr 1.2fr 1fr; align-items: center;">
                    <span class="roadmap-problem-title" style="display: flex; align-items: center; gap: 0.5rem;">
                      <i class="fas ${isPassed ? 'fa-check-circle' : 'fa-circle-dot'}" style="color: ${isPassed ? 'var(--accent)' : '#f59e0b'};"></i>
                      <strong>${this.escapeHtml(attempt.title || attempt.slug.replace(/-/g, ' '))}</strong>
                    </span>
                    <span><span class="difficulty difficulty--${(attempt.difficulty || 'Easy').toLowerCase()}">${this.escapeHtml(attempt.difficulty || 'Easy')}</span></span>
                    <span><span style="color: ${isPassed ? 'var(--accent)' : 'inherit'}; font-weight: 600;">${attempt.accuracy}%</span></span>
                    <span>${formatSeconds(attempt.durationSeconds)}</span>
                    <span style="font-size: 0.825rem; color: var(--text-muted);">${dateStr}</span>
                    <span style="text-align: right;">
                      <button
                        class="btn-play"
                        type="button"
                        data-play-problem="${this.escapeAttribute(attempt.slug)}"
                        title="Replay in DSA Game"
                      >
                        <i class="fas fa-play" style="pointer-events: none;"></i> Play
                      </button>
                    </span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `}
      </article>

      ${this.showDeleteModal ? `
        <div class="modal-backdrop">
          <div class="modal-content glass-panel" style="max-width: 400px; width: 90%;">
            <div class="panel-heading compact" style="margin-bottom: 1rem;">
              <p class="eyebrow" style="color: var(--text-danger);">Confirm Deletion</p>
              <h2>Are you absolutely sure?</h2>
            </div>
            <p style="margin-bottom: 1.5rem;">This will permanently delete your DevPath account, including all DSA analytics, resume insights, and roadmap progress. This action cannot be reversed.</p>
            <div style="display: flex; gap: 1rem; justify-content: flex-end;">
              <button class="btn btn-ghost" type="button" id="cancelDeleteBtn">Cancel</button>
              <button class="btn btn-danger" type="button" id="confirmDeleteBtn">
                <i class="fas fa-trash-can"></i>
                Yes, delete my account
              </button>
            </div>
          </div>
        </div>
      ` : ''}
    `;
  }

  // ─── Aptitude Practice Section ──────────────────────────────────────────────

  private renderAptitudeSection(session: UserSession): string {
    if (this.isAptitudeLoading && this.aptitudeCategories.length === 0) {
      return `
        <div style="text-align: center; padding: 4rem 1rem; color: var(--text-muted);">
          <i class="fas fa-brain fa-spin" style="font-size: 2.5rem; margin-bottom: 1rem; color: #6366f1;"></i>
          <h2>Loading Aptitude Question Banks...</h2>
          <p>Preparing Quantitative, Logical, and Verbal practice sets.</p>
        </div>
      `;
    }

    if (this.aptitudeView === 'quiz' && this.activeAptitudeSession) {
      return this.renderAptitudeQuiz(session);
    }

    if (this.aptitudeView === 'result' && this.aptitudeSessionResult) {
      return this.renderAptitudeResult(session);
    }

    if (this.aptitudeView === 'review' && (this.aptitudeReviewData || this.aptitudeSessionResult)) {
      return this.renderAptitudeReview(session);
    }

    return this.renderAptitudeHub(session);
  }

  private renderAptitudeHub(_session: UserSession): string {
    const stats = this.aptitudeUserStats;
    const totalSessions = stats?.totalSessions || 0;
    const totalAttempted = stats?.totalQuestionsAttempted || 0;
    const overallAccuracy = stats?.overallAccuracy || 0;
    const totalXP = stats?.totalAptitudeXP || 0;

    return `
      <div class="aptitude-shell">
        <!-- Hero Header -->
        <article class="glass-panel aptitude-hero">
          <div class="aptitude-hero__info">
            <p class="eyebrow"><i class="fas fa-brain"></i> Placement & Technical Assessment</p>
            <h1>Aptitude Practice Sets</h1>
            <p>
              Sharpen your core problem solving with standard <strong>10-question practice sets</strong>.
              Covering Quantitative Aptitude, Logical Reasoning, and Verbal Ability from verified question banks.
              Earn <strong>+5 XP</strong> for every correct answer (up to +50 XP per session).
            </p>
          </div>
          <div class="aptitude-hero__stats">
            <div class="aptitude-stat-box">
              <span class="aptitude-stat-val">${totalSessions}</span>
              <span class="aptitude-stat-lbl">Sets Done</span>
            </div>
            <div class="aptitude-stat-box">
              <span class="aptitude-stat-val">${totalAttempted}</span>
              <span class="aptitude-stat-lbl">Questions</span>
            </div>
            <div class="aptitude-stat-box">
              <span class="aptitude-stat-val">${overallAccuracy}%</span>
              <span class="aptitude-stat-lbl">Accuracy</span>
            </div>
            <div class="aptitude-stat-box">
              <span class="aptitude-stat-val" style="color: #f59e0b;">+${totalXP}</span>
              <span class="aptitude-stat-lbl">Aptitude XP</span>
            </div>
          </div>
        </article>

        <!-- Category Grid -->
        <div class="aptitude-category-grid">
          ${this.aptitudeCategories.map((cat) => {
            const catStats = stats?.categoryStats?.[cat.id] || cat.userStats;
            const attempted = catStats?.questionsAttempted || 0;
            const accuracy = catStats?.accuracy || 0;
            const best = catStats?.bestScore || '0/50';

            return `
              <article class="aptitude-category-card">
                <div class="category-header">
                  <div class="category-icon-box" style="background: ${cat.color}20; color: ${cat.color};">
                    <i class="fas ${cat.icon}"></i>
                  </div>
                  <div>
                    <h3>${this.escapeHtml(cat.title)}</h3>
                    <div class="category-meta-chips">
                      <span class="cat-pill"><i class="fas fa-layer-group"></i> ${cat.topicCount} Topics</span>
                      <span class="cat-pill"><i class="fas fa-database"></i> ${cat.totalQuestions} Questions</span>
                    </div>
                  </div>
                </div>

                <p class="category-desc">${this.escapeHtml(cat.description)}</p>

                <div class="category-topics-preview">
                  ${(cat.topics || []).slice(0, 4).map((t) => `<span class="topic-tag">${this.escapeHtml(t)}</span>`).join('')}
                  ${(cat.topics || []).length > 4 ? `<span class="topic-tag topic-tag--more">+${(cat.topics || []).length - 4} more</span>` : ''}
                </div>

                <div class="category-user-stats">
                  <div class="cat-stat">
                    <span>Attempted</span>
                    <strong>${attempted}</strong>
                  </div>
                  <div class="cat-stat">
                    <span>Accuracy</span>
                    <strong>${accuracy}%</strong>
                  </div>
                  <div class="cat-stat">
                    <span>Best Score</span>
                    <strong style="color: #10b981;">${best}</strong>
                  </div>
                </div>

                <div class="category-actions">
                  <button class="btn btn-primary btn-block" type="button" data-start-aptitude="${cat.id}">
                    <i class="fas fa-play"></i> Start Practice (10 MCQs)
                  </button>
                </div>
              </article>
            `;
          }).join('')}
        </div>

        ${this.aptitudeModalCategory ? this.renderAptitudeModal() : ''}
      </div>
    `;
  }

  private renderAptitudeModal(): string {
    const catKey = this.aptitudeModalCategory;
    if (!catKey) return '';
    const cat = this.aptitudeCategories.find((c) => c.id === catKey);
    const topics = this.aptitudeCategoryTopics[catKey] || [];

    return `
      <div class="modal-backdrop" id="aptitudeModalBackdrop">
        <div class="aptitude-modal">
          <div class="aptitude-modal__head">
            <div>
              <p class="eyebrow" style="color: ${cat?.color || '#6366f1'};">Practice Setup</p>
              <h2>${this.escapeHtml(cat?.title || 'Aptitude Practice')}</h2>
            </div>
            <button class="aptitude-modal-close" type="button" id="closeAptitudeModalBtn" aria-label="Close">&times;</button>
          </div>

          <p style="color: var(--text-muted); font-size: 0.88rem; margin-bottom: 1.25rem;">
            Configure your 10-question practice set. Each correct answer awards <strong>5 points (+5 XP)</strong>.
          </p>

          <!-- Mode Selector -->
          <label style="display: block; font-size: 0.8rem; font-weight: 700; color: #cbd5e1; margin-bottom: 0.5rem; text-transform: uppercase;">
            Practice Mode
          </label>
          <div class="mode-selection-group">
            <button class="mode-choice-btn ${this.aptitudeSelectedMode === 'mixed' ? 'is-active' : ''}" type="button" data-aptitude-mode="mixed">
              <i class="fas fa-shuffle"></i>
              <span>Mixed (10)</span>
            </button>
            <button class="mode-choice-btn ${this.aptitudeSelectedMode === 'topic' ? 'is-active' : ''}" type="button" data-aptitude-mode="topic">
              <i class="fas fa-list-check"></i>
              <span>By Topic</span>
            </button>
            <button class="mode-choice-btn ${this.aptitudeSelectedMode === 'difficulty' ? 'is-active' : ''}" type="button" data-aptitude-mode="difficulty">
              <i class="fas fa-gauge"></i>
              <span>Difficulty</span>
            </button>
          </div>

          <!-- Mode specific options -->
          ${this.aptitudeSelectedMode === 'topic' ? `
            <div class="mode-details-box">
              <label style="display: block; font-size: 0.8rem; font-weight: 600; color: #94a3b8; margin-bottom: 0.4rem;">
                Select Topic (Exact 10 Questions)
              </label>
              <select class="topic-select-field" id="aptitudeTopicSelect">
                ${topics.length === 0 ? '<option value="">Loading topics...</option>' : ''}
                ${topics.map((t) => `
                  <option value="${this.escapeAttribute(t.topic)}" ${this.aptitudeSelectedTopic === t.topic ? 'selected' : ''}>
                    ${this.escapeHtml(t.topic)} (${t.total} questions${t.total < 10 ? ' - < 10 available' : ''})
                  </option>
                `).join('')}
              </select>
              ${(() => {
                const currentTopicInfo = topics.find((t) => t.topic === this.aptitudeSelectedTopic);
                if (currentTopicInfo && currentTopicInfo.total < 10) {
                  return `<p style="color: #f87171; font-size: 0.78rem; margin: 0.4rem 0 0;"><i class="fas fa-exclamation-triangle"></i> This topic has ${currentTopicInfo.total} questions. DevPath requires 10 questions for a standard set. Please select another topic or use Mixed Practice.</p>`;
                }
                return '';
              })()}
            </div>
          ` : ''}

          ${this.aptitudeSelectedMode === 'difficulty' ? `
            <div class="mode-details-box">
              <label style="display: block; font-size: 0.8rem; font-weight: 600; color: #94a3b8; margin-bottom: 0.5rem;">
                Choose Difficulty Level
              </label>
              <div class="difficulty-chips">
                ${(['mixed', 'Easy', 'Medium', 'Hard'] as AptitudeDifficulty[]).map((diff) => `
                  <button class="diff-chip ${this.aptitudeSelectedDifficulty === diff ? 'is-active' : ''}" type="button" data-aptitude-diff="${diff}">
                    ${diff === 'mixed' ? 'Mixed Levels' : diff}
                  </button>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <!-- Timer toggle -->
          <div class="timer-toggle-row">
            <div>
              <strong>10-Minute Timed Test</strong>
              <div style="font-size: 0.75rem; color: #94a3b8;">Automatic submission when timer expires</div>
            </div>
            <label class="switch" style="position: relative; display: inline-block; width: 44px; height: 24px; margin: 0;">
              <input type="checkbox" id="aptitudeTimerToggle" ${this.aptitudeEnableTimer ? 'checked' : ''} style="opacity: 0; width: 0; height: 0;">
              <span class="slider round" style="position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: ${this.aptitudeEnableTimer ? '#6366f1' : '#334155'}; transition: .3s; border-radius: 24px;"></span>
            </label>
          </div>

          ${this.aptitudeErrorMessage ? `
            <div style="padding: 0.75rem 1rem; background: rgba(239, 68, 68, 0.15); border: 1px solid rgba(239, 68, 68, 0.4); border-radius: 8px; color: #fca5a5; font-size: 0.825rem; margin-bottom: 1rem;">
              <i class="fas fa-circle-exclamation"></i> ${this.escapeHtml(this.aptitudeErrorMessage)}
            </div>
          ` : ''}

          <div style="display: flex; gap: 0.75rem; justify-content: flex-end;">
            <button class="btn btn-ghost" type="button" id="cancelAptitudeModalBtn">Cancel</button>
            <button class="btn btn-primary" type="button" id="launchAptitudePracticeBtn" ${this.isAptitudeSubmitting ? 'disabled' : ''}>
              ${this.isAptitudeSubmitting ? '<i class="fas fa-spinner fa-spin"></i> Starting...' : '<i class="fas fa-bolt"></i> Launch Practice Set'}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  private renderAptitudeQuiz(_session: UserSession): string {
    const active = this.activeAptitudeSession;
    if (!active || !active.questions || active.questions.length === 0) {
      return `
        <div style="text-align: center; padding: 3rem;">
          <p>No active practice session found.</p>
          <button class="btn btn-primary" type="button" id="backToAptitudeHubBtn">Return to Aptitude</button>
        </div>
      `;
    }

    const currentIdx = this.aptitudeCurrentQuestionIndex;
    const currentQ = active.questions[currentIdx];
    const totalQ = active.questions.length;
    const selectedOption = currentQ ? this.aptitudeAnswers[currentQ.questionId] : undefined;
    const answeredCount = Object.keys(this.aptitudeAnswers).length;
    const progressPercent = Math.round(((currentIdx + 1) / totalQ) * 100);

    const mins = Math.floor(this.aptitudeTimerSecondsRemaining / 60);
    const secs = this.aptitudeTimerSecondsRemaining % 60;
    const timeDisplay = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

    const catTitle = active.category === 'quantitative' ? 'Quantitative' : active.category === 'logical' ? 'Logical' : 'Verbal';
    const catIcon = active.category === 'quantitative' ? 'fa-calculator' : active.category === 'logical' ? 'fa-brain' : 'fa-spell-check';

    return `
      <div class="quiz-shell">
        <!-- Top bar -->
        <div class="quiz-topbar">
          <div class="quiz-category-tag">
            <i class="fas ${catIcon}" style="color: #818cf8;"></i>
            <span>${catTitle} Practice</span>
            <span class="status-pill" style="font-size: 0.72rem; padding: 2px 8px;">${active.mode.toUpperCase()}</span>
          </div>
          <div class="quiz-meta-right">
            ${this.aptitudeEnableTimer ? `
              <div class="quiz-timer-box ${this.aptitudeTimerSecondsRemaining <= 60 ? 'is-warning' : ''}">
                <i class="fas fa-stopwatch"></i>
                <span id="aptitudeTimerDisplay">${timeDisplay}</span>
              </div>
            ` : ''}
            <span class="quiz-stepper-count">Question ${currentIdx + 1} of ${totalQ}</span>
            <button class="btn btn-ghost btn-sm" type="button" id="exitAptitudeQuizBtn" title="Exit Practice">
              <i class="fas fa-xmark"></i> Exit
            </button>
          </div>
        </div>

        <!-- Progress track -->
        <div class="quiz-progress-track">
          <div class="quiz-progress-fill" style="width: ${progressPercent}%;"></div>
        </div>

        <!-- Question stepper dots -->
        <div style="display: flex; gap: 0.35rem; justify-content: center; flex-wrap: wrap; margin-bottom: 0.5rem;">
          ${active.questions.map((q, idx) => {
            const isAnswered = this.aptitudeAnswers[q.questionId] !== undefined;
            const isCurrent = idx === currentIdx;
            let dotStyle = 'background: rgba(255,255,255,0.1); color: #94a3b8; border: 1px solid rgba(255,255,255,0.15);';
            if (isCurrent) {
              dotStyle = 'background: #6366f1; color: #fff; border: 1px solid #818cf8; transform: scale(1.1); font-weight: 800;';
            } else if (isAnswered) {
              dotStyle = 'background: rgba(16, 185, 129, 0.2); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.4); font-weight: 700;';
            }
            return `
              <button
                class="jump-dot-btn"
                type="button"
                data-jump-idx="${idx}"
                style="width: 28px; height: 28px; border-radius: 8px; font-size: 0.75rem; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; ${dotStyle}"
                title="Go to Question ${idx + 1}"
              >
                ${idx + 1}
              </button>
            `;
          }).join('')}
        </div>

        <!-- Question Card -->
        <article class="quiz-question-card">
          <div class="quiz-question-header">
            <span class="quiz-topic-badge"><i class="fas fa-tag"></i> ${this.escapeHtml(currentQ.topic)}</span>
            <span class="quiz-difficulty-badge quiz-difficulty-badge--${(currentQ.difficulty || 'medium').toLowerCase()}">
              ${this.escapeHtml(currentQ.difficulty || 'Medium')}
            </span>
          </div>

          <h2 class="quiz-question-text">${this.escapeHtml(currentQ.question)}</h2>

          <!-- 4 Options -->
          <div class="quiz-options-grid">
            ${currentQ.options.map((optText, optIdx) => {
              const optionKey = ['A', 'B', 'C', 'D'][optIdx] ?? String.fromCharCode(65 + optIdx);
              const isSelected = selectedOption === optionKey;
              const cleanText = optText.replace(/^[A-D][\).\s]\s*/i, '').trim();
              return `
                <div class="quiz-option-item ${isSelected ? 'is-selected' : ''}" data-option-key="${optionKey}" data-question-id="${currentQ.questionId}">
                  <span class="option-prefix">${optionKey}</span>
                  <span class="option-label-text">${this.escapeHtml(cleanText || optText)}</span>
                  ${isSelected ? '<i class="fas fa-circle-check" style="color: #818cf8; font-size: 1.1rem;"></i>' : ''}
                </div>
              `;
            }).join('')}
          </div>
        </article>

        <!-- Navigation Controls -->
        <div class="quiz-controls-row">
          <button class="btn btn-ghost" type="button" id="aptitudePrevQuestionBtn" ${currentIdx === 0 ? 'disabled' : ''}>
            <i class="fas fa-arrow-left"></i> Previous
          </button>

          <div style="font-size: 0.85rem; color: #94a3b8;">
            Answered: <strong>${answeredCount}</strong> / ${totalQ}
          </div>

          <div style="display: flex; gap: 0.5rem;">
            ${currentIdx < totalQ - 1 ? `
              <button class="btn btn-primary" type="button" id="aptitudeNextQuestionBtn">
                Next <i class="fas fa-arrow-right"></i>
              </button>
            ` : ''}
            <button class="btn ${currentIdx === totalQ - 1 ? 'btn-primary' : 'btn-ghost'}" type="button" id="aptitudeSubmitQuizBtn" ${this.isAptitudeSubmitting ? 'disabled' : ''}>
              ${this.isAptitudeSubmitting ? '<i class="fas fa-spinner fa-spin"></i> Submitting...' : '<i class="fas fa-check-double"></i> Submit Set'}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  private renderAptitudeResult(_session: UserSession): string {
    const res = this.aptitudeSessionResult;
    if (!res) {
      return `
        <div style="text-align: center; padding: 3rem;">
          <p>No result found.</p>
          <button class="btn btn-primary" type="button" id="backToAptitudeHubBtn">Back to Hub</button>
        </div>
      `;
    }

    const isHigh = res.accuracy >= 70;
    const isMedium = res.accuracy >= 40 && res.accuracy < 70;
    const celebrationIcon = isHigh ? '🏆' : isMedium ? '🎯' : '💪';
    const celebrationTitle = isHigh ? 'Outstanding Performance!' : isMedium ? 'Good Effort!' : 'Keep Practicing!';

    return `
      <div class="aptitude-shell">
        <article class="aptitude-result-card">
          <div class="result-celebration-icon">${celebrationIcon}</div>
          <h1 class="result-heading">${celebrationTitle}</h1>
          <p class="result-score-subtitle">You completed the 10-Question Aptitude Set</p>

          <div class="result-score-highlight">${res.score} / ${res.maxScore}</div>
          <p style="color: #94a3b8; font-size: 0.88rem; margin-bottom: 1.5rem;">
            Points Earned (5 pts per correct answer)
          </p>

          <div class="result-metrics-grid">
            <div class="result-metric-card">
              <strong style="color: #34d399;">${res.correctAnswers}</strong>
              <span>Correct</span>
            </div>
            <div class="result-metric-card">
              <strong style="color: #f87171;">${res.incorrectAnswers}</strong>
              <span>Incorrect</span>
            </div>
            <div class="result-metric-card">
              <strong style="color: #94a3b8;">${res.unanswered}</strong>
              <span>Skipped</span>
            </div>
            <div class="result-metric-card">
              <strong style="color: #fbbf24;">+${res.xpEarned} XP</strong>
              <span>Awarded</span>
            </div>
          </div>

          <div style="display: flex; justify-content: center; gap: 2rem; margin-bottom: 2rem; font-size: 0.88rem; color: #94a3b8;">
            <div><i class="fas fa-crosshairs" style="color: #818cf8;"></i> Accuracy: <strong>${res.accuracy}%</strong></div>
            <div><i class="fas fa-stopwatch" style="color: #38bdf8;"></i> Time: <strong>${formatSeconds(res.timeSpentSeconds)}</strong></div>
          </div>

          <div class="result-actions-row">
            <button class="btn btn-primary" type="button" id="reviewAptitudeAnswersBtn">
              <i class="fas fa-book-open"></i> Review Answers & Explanations
            </button>
            <button class="btn btn-ghost" type="button" id="repeatAptitudePracticeBtn">
              <i class="fas fa-rotate-right"></i> Practice Another Set
            </button>
            <button class="btn btn-ghost" type="button" id="backToAptitudeHubBtn">
              <i class="fas fa-arrow-left"></i> Aptitude Hub
            </button>
          </div>
        </article>
      </div>
    `;
  }

  private renderAptitudeReview(_session: UserSession): string {
    const res = this.aptitudeReviewData || this.aptitudeSessionResult;
    if (!res || !res.questions || res.questions.length === 0) {
      return `
        <div style="text-align: center; padding: 3rem;">
          <p>Review data is not available.</p>
          <button class="btn btn-primary" type="button" id="backToAptitudeHubBtn">Back to Hub</button>
        </div>
      `;
    }

    return `
      <div class="aptitude-shell" style="max-width: 860px; margin: 0 auto;">
        <div class="aptitude-review-header">
          <div>
            <p class="eyebrow" style="color: #818cf8;"><i class="fas fa-magnifying-glass"></i> Session Review</p>
            <h2 style="font-size: 1.4rem; font-weight: 800; color: #fff; margin: 0.2rem 0;">
              Answers & Detailed Explanations
            </h2>
            <small style="color: var(--text-muted);">
              Score: <strong>${res.score}/${res.maxScore}</strong> &bull; Accuracy: <strong>${res.accuracy}%</strong> &bull; XP: <strong>+${res.xpEarned}</strong>
            </small>
          </div>
          <button class="btn btn-ghost" type="button" id="backFromReviewBtn">
            <i class="fas fa-arrow-left"></i> Back to Hub
          </button>
        </div>

        <div class="review-questions-list">
          ${res.questions.map((q, index) => {
            const isCorrect = q.isCorrect;
            const selectedOpt = q.selectedOption;
            const correctOpt = q.correctOption;

            return `
              <article class="review-item-card ${isCorrect ? 'is-correct' : 'is-incorrect'}">
                <div class="review-item-top">
                  <div style="display: flex; align-items: center; gap: 0.6rem;">
                    <span style="font-weight: 800; font-size: 0.95rem; color: #e2e8f0;">Q${index + 1}.</span>
                    <span class="quiz-topic-badge">${this.escapeHtml(q.topic)}</span>
                    <span class="quiz-difficulty-badge quiz-difficulty-badge--${(q.difficulty || 'medium').toLowerCase()}">${this.escapeHtml(q.difficulty || 'Medium')}</span>
                  </div>
                  <span class="review-status-badge ${isCorrect ? 'review-status-badge--correct' : 'review-status-badge--incorrect'}">
                    <i class="fas ${isCorrect ? 'fa-circle-check' : 'fa-circle-xmark'}"></i>
                    ${isCorrect ? 'CORRECT (+5 pts)' : selectedOpt ? 'INCORRECT (0 pts)' : 'UNANSWERED (0 pts)'}
                  </span>
                </div>

                <h3 style="font-size: 1.05rem; font-weight: 600; color: #f8fafc; line-height: 1.5; margin: 0 0 1rem;">
                  ${this.escapeHtml(q.question)}
                </h3>

                <!-- Options status -->
                <div class="quiz-options-grid" style="gap: 0.5rem; margin-bottom: 1rem;">
                  ${q.options.map((optText, optIdx) => {
                    const optKey = ['A', 'B', 'C', 'D'][optIdx] ?? String.fromCharCode(65 + optIdx);
                    const isUserChoice = selectedOpt === optKey;
                    const isRightAnswer = correctOpt === optKey;
                    const cleanText = optText.replace(/^[A-D][\).\s]\s*/i, '').trim();

                    let customStyle = '';
                    let iconHtml = '';
                    if (isRightAnswer) {
                      customStyle = 'border-color: #10b981; background: rgba(16, 185, 129, 0.12);';
                      iconHtml = '<i class="fas fa-check" style="color: #34d399; margin-left: auto;"></i>';
                    } else if (isUserChoice && !isCorrect) {
                      customStyle = 'border-color: #ef4444; background: rgba(239, 68, 68, 0.12);';
                      iconHtml = '<i class="fas fa-xmark" style="color: #f87171; margin-left: auto;"></i>';
                    }

                    return `
                      <div class="quiz-option-item" style="padding: 0.75rem 1rem; cursor: default; ${customStyle}">
                        <span class="option-prefix" style="${isRightAnswer ? 'background: #10b981; color: #fff;' : (isUserChoice && !isCorrect ? 'background: #ef4444; color: #fff;' : '')}">${optKey}</span>
                        <span class="option-label-text" style="font-size: 0.92rem; ${isRightAnswer ? 'color: #34d399; font-weight: 700;' : ''}">${this.escapeHtml(cleanText || optText)}</span>
                        ${iconHtml}
                      </div>
                    `;
                  }).join('')}
                </div>

                <div class="review-answers-box">
                  <div class="review-ans-col">
                    <strong>Your Choice:</strong>
                    <span style="font-weight: 700; color: ${isCorrect ? '#34d399' : '#f87171'};">
                      ${selectedOpt ? `Option ${selectedOpt}` : 'None (Skipped)'}
                    </span>
                  </div>
                  <div class="review-ans-col">
                    <strong>Correct Choice:</strong>
                    <span style="font-weight: 700; color: #34d399;">Option ${correctOpt} (${this.escapeHtml(q.correctAnswer)})</span>
                  </div>
                </div>

                <!-- Explanation Box -->
                <div class="explanation-callout">
                  <strong><i class="fas fa-lightbulb" style="color: #fbbf24;"></i> Step-by-Step Explanation:</strong>
                  <p style="margin: 0.4rem 0 0; line-height: 1.55;">
                    ${this.escapeHtml(q.explanation || 'Detailed explanation not provided.')}
                  </p>
                </div>
              </article>
            `;
          }).join('')}
        </div>

        <div style="text-align: center; margin: 2rem 0;">
          <button class="btn btn-primary btn-lg" type="button" id="backToAptitudeHubBtn2">
            <i class="fas fa-arrow-left"></i> Back to Aptitude Hub
          </button>
        </div>
      </div>
    `;
  }

  // ─── Aptitude Action Handlers ────────────────────────────────────────────────

  private async loadAptitudeData() {
    this.isAptitudeLoading = true;
    try {
      const [cats, stats] = await Promise.all([
        fetchAptitudeCategories(this.session),
        this.session ? fetchUserAptitudeStats(this.session) : Promise.resolve(null),
      ]);
      this.aptitudeCategories = cats;
      this.aptitudeUserStats = stats;
    } catch (err) {
      console.warn('Failed to load aptitude categories or stats:', err);
    } finally {
      this.isAptitudeLoading = false;
      if (this.activeSection === 'aptitude') {
        this.render();
      }
    }
  }

  private async loadAptitudeTopicsForCategory(catKey: AptitudeCategoryKey) {
    if (this.aptitudeCategoryTopics[catKey] && this.aptitudeCategoryTopics[catKey].length > 0) {
      return;
    }
    try {
      const topics = await fetchAptitudeTopics(this.session, catKey);
      this.aptitudeCategoryTopics[catKey] = topics;
      if (topics.length > 0 && !this.aptitudeSelectedTopic) {
        this.aptitudeSelectedTopic = topics[0].topic;
      }
    } catch (err) {
      console.warn(`Failed to load topics for category ${catKey}:`, err);
    }
  }

  private async handleLaunchAptitudePractice() {
    if (!this.session) {
      this.notice = { tone: 'error', text: 'You must be signed in to practice aptitude sets.' };
      this.render();
      return;
    }
    const catKey = this.aptitudeModalCategory;
    if (!catKey) return;

    this.aptitudeErrorMessage = null;
    this.isAptitudeSubmitting = true;
    this.render();

    try {
      const sessionData = await startAptitudePracticeSession(this.session, {
        category: catKey,
        mode: this.aptitudeSelectedMode,
        topic: this.aptitudeSelectedMode === 'topic' ? this.aptitudeSelectedTopic : undefined,
        difficulty: this.aptitudeSelectedMode === 'difficulty' ? this.aptitudeSelectedDifficulty : undefined,
      });

      this.activeAptitudeSession = sessionData;
      this.aptitudeCurrentQuestionIndex = 0;
      this.aptitudeAnswers = {};
      this.aptitudeModalCategory = null;
      this.aptitudeView = 'quiz';
      this.startAptitudeTimer();
    } catch (err: any) {
      this.aptitudeErrorMessage = err.message || 'Failed to start practice session. Please try again.';
    } finally {
      this.isAptitudeSubmitting = false;
      this.render();
    }
  }

  private startAptitudeTimer() {
    this.stopAptitudeTimer();
    if (!this.aptitudeEnableTimer) return;
    this.aptitudeTimerSecondsRemaining = 600; // 10 minutes
    this.aptitudeTimerInterval = window.setInterval(() => {
      this.aptitudeTimerSecondsRemaining--;
      const timerEl = this.root.querySelector('#aptitudeTimerDisplay');
      if (timerEl) {
        const mins = Math.floor(this.aptitudeTimerSecondsRemaining / 60);
        const secs = this.aptitudeTimerSecondsRemaining % 60;
        timerEl.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        const timerBox = this.root.querySelector('.quiz-timer-box');
        if (this.aptitudeTimerSecondsRemaining <= 60 && timerBox) {
          timerBox.classList.add('is-warning');
        }
      }
      if (this.aptitudeTimerSecondsRemaining <= 0) {
        this.stopAptitudeTimer();
        alert('Time is up! Your practice set is being submitted automatically.');
        void this.handleSubmitAptitudePractice(true);
      }
    }, 1000);
  }

  private stopAptitudeTimer() {
    if (this.aptitudeTimerInterval !== null) {
      clearInterval(this.aptitudeTimerInterval);
      this.aptitudeTimerInterval = null;
    }
  }

  private async handleSaveAnswer(questionId: number, selectedOption: string) {
    this.aptitudeAnswers[questionId] = selectedOption;
    if (this.session && this.activeAptitudeSession) {
      void saveAptitudeAnswer(this.session, this.activeAptitudeSession.sessionId, questionId, selectedOption);
    }
  }

  private async handleSubmitAptitudePractice(force = false) {
    if (!this.session || !this.activeAptitudeSession) return;
    const totalQ = this.activeAptitudeSession.questions.length;
    const answeredCount = Object.keys(this.aptitudeAnswers).length;

    if (!force && answeredCount < totalQ) {
      const confirmSubmit = window.confirm(
        `You have answered ${answeredCount} of ${totalQ} questions. Are you sure you want to submit your set now? Unanswered questions score 0 points.`
      );
      if (!confirmSubmit) return;
    }

    this.stopAptitudeTimer();
    this.isAptitudeSubmitting = true;
    this.render();

    try {
      const answersPayload = Object.entries(this.aptitudeAnswers).map(([qid, opt]) => ({
        questionId: Number(qid),
        selectedOption: opt,
      }));
      const timeSpent = 600 - (this.aptitudeEnableTimer ? this.aptitudeTimerSecondsRemaining : 0);

      const result = await submitAptitudePracticeSession(
        this.session,
        this.activeAptitudeSession.sessionId,
        answersPayload,
        timeSpent > 0 ? timeSpent : 45
      );

      this.aptitudeSessionResult = result;
      this.aptitudeReviewData = result;
      this.aptitudeView = 'result';
      this.activeAptitudeSession = null;

      // Handle XP toast and Level up
      if (result.xpResult?.awarded && result.xpResult.xpAwarded > 0) {
        this.triggerXPToast(
          `+${result.xpResult.xpAwarded} XP (Aptitude Score: ${result.score}/50)`,
          result.xpResult.xpAwarded,
          'fa-brain'
        );
        if (result.xpResult.newXP !== undefined && this.session.analytics) {
          this.session.analytics.xp = result.xpResult.newXP;
          this.session.xpProgress = calculateXPProgress(result.xpResult.newXP);
        }
        if (result.xpResult.levelUp) {
          setTimeout(() => {
            this.triggerLevelUp(result.xpResult!.newLevel!, result.xpResult!.levelsGained || 1);
          }, 800);
        }
      }

      // Refresh stats
      void this.loadAptitudeData();
    } catch (err: any) {
      alert(`Submission error: ${err.message || 'Could not submit practice set.'}`);
    } finally {
      this.isAptitudeSubmitting = false;
      this.render();
    }
  }

  private attachEvents() {
    this.root.querySelectorAll<HTMLButtonElement>('[data-auth-mode]').forEach((button) => {
      button.addEventListener('click', () => {
        this.captureAuthDraft();
        this.authMode = (button.dataset.authMode as AuthMode | 'forgot') ?? 'login';
        this.notice = null;
        this.render();
      });
    });

    this.root.querySelector<HTMLFormElement>('#authForm')?.addEventListener('submit', (event) => {
      void this.handleAuthSubmit(event);
    });
    this.root.querySelector<HTMLButtonElement>('#googleAuth')?.addEventListener('click', () => {
      void this.handleGoogleAuth();
    });
    this.root.querySelector<HTMLButtonElement>('#demoLogin')?.addEventListener('click', () => {
      this.session = createDemoSession();
      this.notice = { tone: 'success', text: 'Demo dashboard loaded with sample analytics.' };
      this.activeSection = 'overview';
      this.view = 'app';
      this.render();
    });
    this.root.querySelector<HTMLFormElement>('#onboardingForm')?.addEventListener('submit', (event) => {
      this.handleOnboardingSubmit(event);
    });
    this.root.querySelector<HTMLInputElement>('#resumeUpload')?.addEventListener('change', (event) => {
      void this.handleResumeUpload(event);
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-section]').forEach((button) => {
      button.addEventListener('click', () => {
        const targetSection = button.dataset.section as DashboardSection;
        if (this.activeSection === 'game' && targetSection !== 'game') {
          this.destroyGame();
        }
        if (this.activeSection === 'aptitude' && targetSection !== 'aptitude') {
          this.stopAptitudeTimer();
        }
        this.activeSection = targetSection;
        if (targetSection === 'profile') {
          void this.loadXPHistory();
        }
        if (targetSection === 'aptitude') {
          void this.loadAptitudeData();
        }
        this.notice = null;
        this.render();
      });
    });
    this.root.querySelector<HTMLButtonElement>('#refreshXPHistoryBtn')?.addEventListener('click', () => {
      void this.loadXPHistory();
    });
    const closeCelebration = () => {
      this.levelUpCelebration = null;
      this.render();
    };
    this.root.querySelector<HTMLButtonElement>('#closeLevelUpBtn')?.addEventListener('click', closeCelebration);
    this.root.querySelector<HTMLButtonElement>('#dismissLevelUpBtn')?.addEventListener('click', closeCelebration);
    this.root.querySelector<HTMLElement>('#levelUpOverlay')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeCelebration();
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-roadmap-week]').forEach((button) => {
      button.addEventListener('click', () => {
        const nextWeek = Number(button.dataset.roadmapWeek ?? this.selectedRoadmapWeek);
        this.selectedRoadmapWeek = nextWeek;
        this.render();
      });
    });
    this.root.querySelectorAll<HTMLInputElement>('[data-problem-toggle]').forEach((checkbox) => {
      checkbox.addEventListener('change', () => {
        if (!this.session) return;
        void this.handleRoadmapToggle(
          Number(checkbox.dataset.week ?? this.selectedRoadmapWeek),
          String(checkbox.dataset.problemId ?? ''),
          checkbox.checked,
        );
      });
    });
    // Play in Game buttons — switch to game tab and preload slug
    this.root.querySelectorAll<HTMLElement>('[data-play-problem]').forEach((button) => {
      button.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        const slug = button.dataset.playProblem || button.getAttribute('data-play-problem') || '';
        if (slug) {
          this.playProblemInGame(slug);
        }
      });
    });
    this.root.querySelector<HTMLButtonElement>('#signOutButton')?.addEventListener('click', () => {
      signOut();
      this.session = null;
      this.authMode = 'login';
      this.activeSection = 'overview';
      this.view = 'landing';
      this.notice = { tone: 'neutral', text: 'You have been logged out.' };
      this.render();
    });
    this.root.querySelector<HTMLFormElement>('#jobFilterForm')?.addEventListener('submit', (event) => {
      event.preventDefault();
      this.handleJobFilters(event.currentTarget as HTMLFormElement);
    });
    this.root.querySelector<HTMLFormElement>('#companyForm')?.addEventListener('submit', (event) => {
      event.preventDefault();
      this.handleCompanySubmit(event.currentTarget as HTMLFormElement);
    });
    this.root.querySelector<HTMLButtonElement>('#openDeleteModalBtn')?.addEventListener('click', () => {
      this.showDeleteModal = true;
      this.render();
    });
    this.root.querySelector<HTMLButtonElement>('#cancelDeleteBtn')?.addEventListener('click', () => {
      this.showDeleteModal = false;
      this.render();
    });
    this.root.querySelector<HTMLButtonElement>('#confirmDeleteBtn')?.addEventListener('click', () => {
      void this.handleDeleteAccount();
    });

    const goApp = () => {
        if (this.session) {
            this.view = this.session.onboardingComplete ? 'app' : 'onboarding';
        } else {
            this.view = 'auth';
            this.authMode = 'register';
        }
        this.render();
    };
    ['#landingNavDashboardBtn', '#landingHeroGetStarted', '#landingBottomGetStarted', '#landingNavGetStartedBtn'].forEach(id => {
        this.root.querySelector(id)?.addEventListener('click', goApp);
    });

    const goDemo = () => {
        this.session = createDemoSession();
        this.notice = { tone: 'success', text: 'Demo dashboard loaded with sample analytics.' };
        this.activeSection = 'overview';
        this.view = 'app';
        this.render();
    };
    ['#landingNavDemoBtn', '#landingHeroDemo', '#landingBottomDemo'].forEach(id => {
        this.root.querySelector(id)?.addEventListener('click', goDemo);
    });

    const goLogin = () => {
        this.view = 'auth';
        this.authMode = 'login';
        this.render();
    };
    ['#landingNavSignInBtn', '#landingHeroSignIn', '#landingBottomSignIn'].forEach(id => {
        this.root.querySelector(id)?.addEventListener('click', goLogin);
    });

    // ─── Aptitude Practice Event Listeners ───
    this.root.querySelector<HTMLButtonElement>('#overviewAptitudeCta')?.addEventListener('click', () => {
      this.activeSection = 'aptitude';
      void this.loadAptitudeData();
      this.render();
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-start-aptitude]').forEach((button) => {
      button.addEventListener('click', () => {
        const catKey = button.dataset.startAptitude as AptitudeCategoryKey;
        this.aptitudeModalCategory = catKey;
        this.aptitudeErrorMessage = null;
        void this.loadAptitudeTopicsForCategory(catKey).then(() => {
          this.render();
        });
        this.render();
      });
    });

    const closeAptitudeModal = () => {
      this.aptitudeModalCategory = null;
      this.aptitudeErrorMessage = null;
      this.render();
    };
    this.root.querySelector<HTMLButtonElement>('#closeAptitudeModalBtn')?.addEventListener('click', closeAptitudeModal);
    this.root.querySelector<HTMLButtonElement>('#cancelAptitudeModalBtn')?.addEventListener('click', closeAptitudeModal);
    this.root.querySelector<HTMLElement>('#aptitudeModalBackdrop')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeAptitudeModal();
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-aptitude-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.aptitudeSelectedMode = (btn.dataset.aptitudeMode as AptitudeMode) || 'mixed';
        this.render();
      });
    });

    this.root.querySelector<HTMLSelectElement>('#aptitudeTopicSelect')?.addEventListener('change', (e) => {
      this.aptitudeSelectedTopic = (e.target as HTMLSelectElement).value;
      this.render();
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-aptitude-diff]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.aptitudeSelectedDifficulty = (btn.dataset.aptitudeDiff as AptitudeDifficulty) || 'mixed';
        this.render();
      });
    });

    this.root.querySelector<HTMLInputElement>('#aptitudeTimerToggle')?.addEventListener('change', (e) => {
      this.aptitudeEnableTimer = (e.target as HTMLInputElement).checked;
      this.render();
    });

    this.root.querySelector<HTMLButtonElement>('#launchAptitudePracticeBtn')?.addEventListener('click', () => {
      void this.handleLaunchAptitudePractice();
    });

    this.root.querySelectorAll<HTMLElement>('.quiz-option-item').forEach((item) => {
      item.addEventListener('click', () => {
        const optionKey = item.dataset.optionKey;
        const qidStr = item.dataset.questionId;
        if (optionKey && qidStr) {
          void this.handleSaveAnswer(Number(qidStr), optionKey);
          this.render();
        }
      });
    });

    this.root.querySelector<HTMLButtonElement>('#aptitudePrevQuestionBtn')?.addEventListener('click', () => {
      if (this.aptitudeCurrentQuestionIndex > 0) {
        this.aptitudeCurrentQuestionIndex--;
        this.render();
      }
    });

    this.root.querySelector<HTMLButtonElement>('#aptitudeNextQuestionBtn')?.addEventListener('click', () => {
      if (this.activeAptitudeSession && this.aptitudeCurrentQuestionIndex < this.activeAptitudeSession.questions.length - 1) {
        this.aptitudeCurrentQuestionIndex++;
        this.render();
      }
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-jump-idx]').forEach((dot) => {
      dot.addEventListener('click', () => {
        const targetIdx = Number(dot.dataset.jumpIdx);
        if (!isNaN(targetIdx)) {
          this.aptitudeCurrentQuestionIndex = targetIdx;
          this.render();
        }
      });
    });

    this.root.querySelector<HTMLButtonElement>('#aptitudeSubmitQuizBtn')?.addEventListener('click', () => {
      void this.handleSubmitAptitudePractice();
    });

    this.root.querySelector<HTMLButtonElement>('#exitAptitudeQuizBtn')?.addEventListener('click', () => {
      const confirmExit = window.confirm('Are you sure you want to exit? Your practice progress will be lost.');
      if (confirmExit) {
        this.stopAptitudeTimer();
        this.activeAptitudeSession = null;
        this.aptitudeView = 'hub';
        this.render();
      }
    });

    this.root.querySelector<HTMLButtonElement>('#reviewAptitudeAnswersBtn')?.addEventListener('click', () => {
      this.aptitudeView = 'review';
      this.render();
    });

    this.root.querySelector<HTMLButtonElement>('#repeatAptitudePracticeBtn')?.addEventListener('click', () => {
      if (this.aptitudeSessionResult) {
        this.aptitudeModalCategory = this.aptitudeSessionResult.category;
      }
      this.aptitudeView = 'hub';
      this.render();
    });

    this.root.querySelector<HTMLButtonElement>('#backToAptitudeHubBtn')?.addEventListener('click', () => {
      this.aptitudeView = 'hub';
      this.render();
    });

    this.root.querySelector<HTMLButtonElement>('#backToAptitudeHubBtn2')?.addEventListener('click', () => {
      this.aptitudeView = 'hub';
      this.render();
    });

    this.root.querySelector<HTMLButtonElement>('#backFromReviewBtn')?.addEventListener('click', () => {
      this.aptitudeView = 'hub';
      this.render();
    });
  }

  private async handleAuthSubmit(event: SubmitEvent) {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    const data = new FormData(form);
    this.authDraft = {
      name: String(data.get('name') ?? '').trim(),
      email: String(data.get('email') ?? '').trim(),
      password: String(data.get('password') ?? ''),
      confirmPassword: String(data.get('confirmPassword') ?? ''),
    };

    if (this.authMode === 'forgot') {
      try {
        this.pending = true;
        this.render();
        const message = await requestPasswordReset(this.authDraft.email);
        this.pending = false;
        this.authMode = 'login';
        this.notice = { tone: 'success', text: message };
        this.render();
      } catch (error) {
        this.showError(error);
      }
      return;
    }

    if (this.authMode === 'register' && this.authDraft.password !== this.authDraft.confirmPassword) {
      this.notice = { tone: 'error', text: 'Passwords do not match.' };
      this.render();
      return;
    }

    try {
      this.pending = true;
      this.render();
      this.session = await authenticate(this.authMode, this.authDraft);
      this.pending = false;
      this.notice = {
        tone: 'success',
        text: this.session.onboardingComplete ? 'Dashboard unlocked.' : 'Account ready. Complete onboarding next.',
      };
      if (this.authMode === 'register') {
        triggerConfetti();
      }
      this.render();
    } catch (error) {
      this.showError(error);
    }
  }

  private async handleGoogleAuth() {
    if (!window.google) {
      this.showError(new Error('Google Identity Services not loaded.'));
      return;
    }

    try {
      this.pending = true;
      this.render();

      const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

      if (!this.googleInitialized) {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response: any) => {
            try {
              this.session = await authenticateWithGoogleToken(response.credential);
              this.pending = false;
              this.notice = { tone: 'success', text: 'Google authentication completed.' };
              this.render();
            } catch (error) {
              this.pending = false;
              this.showError(error);
            }
          },
        });
        this.googleInitialized = true;
      }

      window.google.accounts.id.prompt((notification: any) => {
        if (notification.isNotDisplayed?.() || notification.isSkippedMoment?.()) {
          this.pending = false;
          this.render();
        }
      });
    } catch (error) {
      this.pending = false;
      this.showError(error);
    }
  }

  private async handleOnboardingSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (!this.session) return;
    const form = event.currentTarget as HTMLFormElement;
    const preferences = this.readPreferences(form);
    this.session = await completeOnboarding(this.session, preferences, this.resumeDraft ?? undefined);
    this.resumeDraft = null;
    this.activeSection = 'overview';
    this.notice = { tone: 'success', text: 'Your personalized dashboard is live.' };
    triggerConfetti();
    this.render();
  }

  private async handleResumeUpload(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    try {
      this.pending = true;
      this.notice = { tone: 'neutral', text: `Analyzing "${file.name}" with ATS Engine...` };
      this.render();
      
      const role = this.session?.preferences.interestArea || 'Software Engineer';
      const insights = await uploadResumeToAI(this.session ?? createDemoSession(), file, role);
      
      const displayScore = insights.ats_score ?? insights.resume_score ?? insights.confidence ?? 0;
      if (this.session?.onboardingComplete) {
        this.session = await updateSession(this.session, { resumeInsights: insights });
        this.notice = { tone: 'success', text: `AI Resume Screening complete! ATS Score: ${displayScore}/100.` };
      } else {
        this.resumeDraft = insights;
        this.notice = { tone: 'success', text: `AI Resume Screening complete! ATS Score: ${displayScore}/100.` };
      }
      this.pending = false;
      this.render();
    } catch (error) {
      this.pending = false;
      this.showError(error);
    }
  }

  private handleJobFilters(form: HTMLFormElement) {
    const data = new FormData(form);
    this.jobFilters = {
      remote: data.get('remote') === 'on',
      internship: data.get('internship') === 'on',
      fullTime: data.get('fullTime') === 'on',
      experienceLevel: this.parseFilterLevel(data.get('experienceLevel')),
    };
    this.render();
  }

  private async handleCompanySubmit(form: HTMLFormElement) {
    if (!this.session) return;
    const data = new FormData(form);
    this.companyDraft = String(data.get('company') ?? '').trim() || 'Google';
    this.companyAnalysis = analyzeDreamCompany(this.session, this.companyDraft);
    this.session = await updateSession(this.session, {
      preferences: {
        ...this.session.preferences,
        dreamCompanies: [this.companyDraft, ...this.session.preferences.dreamCompanies.filter((item) => item !== this.companyDraft)].slice(0, 5),
      },
    });
    this.notice = { tone: 'success', text: `${this.companyDraft} readiness updated.` };
    this.render();
  }

  private async handleDeleteAccount() {
    if (!this.session) return;

    try {
      this.pending = true;
      this.render();
      await deleteAccount(this.session);
      signOut();
      this.session = null;
      this.authMode = 'login';
      this.activeSection = 'overview';
      this.view = 'landing';
      this.showDeleteModal = false;
      this.notice = { tone: 'success', text: 'Your account has been deleted.' };
      this.render();
    } catch (error) {
      this.showError(error);
    }
  }

  private mountGame(targetSlug?: string) {
    const mount = this.root.querySelector<HTMLElement>('#dsaGameMount');
    if (!mount || !this.session) return;
    this.destroyGame();
    const initial = targetSlug || this.pendingGameSlug || undefined;
    this.pendingGameSlug = null;
    this.dsaGame = new DsaGame(mount, {
      initialSlug: initial,
      onAnalyticsEvent: (event) => this.handleGameEvent(event),
    });
  }

  private async handleGameEvent(event: DsaGameEvent) {
    if (!this.session) return;
    const isSolved = event.type === 'problem_solved' || event.accuracy === 100;
    this.session = await recordGameEvent(this.session, event);

    if (isSolved && event.slug) {
      let matchedWeek: number | undefined;
      let matchedId: string = event.slug;

      if (this.roadmapProgress) {
        for (const week of this.roadmapProgress.weeks) {
          const problem = week.problems.find(
            (p) => p.slug === event.slug || p.title.toLowerCase() === event.title.toLowerCase(),
          );
          if (problem) {
            problem.solved = true;
            matchedWeek = week.week;
            matchedId = problem.id;
            break;
          }
        }
        const allProblems = this.roadmapProgress.weeks.flatMap((w) => w.problems);
        this.roadmapProgress.solvedCount = allProblems.filter((p) => p.solved).length;
        this.roadmapProgress.completionPercent = allProblems.length > 0
          ? Math.round((this.roadmapProgress.solvedCount / allProblems.length) * 100)
          : 0;
      }

      await markRoadmapProblemSolved(this.session, matchedId, matchedWeek);
      await markRoadmapProblemSolved(this.session, event.slug, matchedWeek);

      const isDaily = Boolean(event.isDaily);
      const { session: updatedSession, award } = await recordProblemSolveXP(this.session, {
        slug: event.slug,
        title: event.title,
        isDaily,
      });
      this.session = updatedSession;

      if (award?.awarded) {
        this.triggerXPToast(`+${award.xpAwarded} XP (${isDaily ? 'Daily LeetCode' : 'Problem Solved'})`, award.xpAwarded, isDaily ? 'fa-star' : 'fa-code');
        if (award.levelUp) {
          setTimeout(() => {
            this.triggerLevelUp(award.newLevel, award.levelsGained);
          }, 400);
        }
        this.notice = {
          tone: 'success',
          text: `"${event.title || event.slug.replace(/-/g, ' ')}" completed! Earned +${award.xpAwarded} XP (Level ${award.newLevel} • ${this.session.analytics.xp.toLocaleString()} Total XP).`,
        };
      } else {
        this.notice = {
          tone: 'success',
          text: `"${event.title || event.slug.replace(/-/g, ' ')}" completed! Solve recorded in profile & roadmap. (XP was already awarded on first solve).`,
        };
      }
    } else if (event.type === 'problem_solved') {
      this.notice = { tone: 'success', text: 'Solve recorded in profile and roadmap.' };
    }
  }

  private destroyGame() {
    this.dsaGame?.destroy();
    this.dsaGame = null;
  }

  private readPreferences(form: HTMLFormElement): Partial<UserPreferences> {
    const data = new FormData(form);
    return {
      interestArea: this.parseInterest(data.get('interestArea')),
      experienceLevel: this.parseLevel(data.get('experienceLevel')),
      weeklyHours: Number(data.get('weeklyHours') ?? 6),
      goal: String(data.get('goal') ?? '').trim(),
    };
  }

  private captureAuthDraft() {
    const form = this.root.querySelector<HTMLFormElement>('#authForm');
    if (!form) return;
    const data = new FormData(form);
    this.authDraft = {
      name: String(data.get('name') ?? '').trim(),
      email: String(data.get('email') ?? '').trim(),
      password: String(data.get('password') ?? ''),
      confirmPassword: String(data.get('confirmPassword') ?? ''),
    };
  }

  private showError(error: unknown) {
    this.pending = false;
    this.notice = { tone: 'error', text: error instanceof Error ? error.message : 'Something went wrong.' };
    this.render();
  }

  private renderAuthTab(mode: AuthMode | 'forgot', label: string): string {
    return `
      <button class="auth-tab ${this.authMode === mode ? 'is-active' : ''}" type="button" data-auth-mode="${mode}">
        ${label}
      </button>
    `;
  }

  private renderField(label: string, name: keyof AuthDraft, type: string, placeholder: string, value: string, autocomplete: string): string {
    return `
      <label class="field-group">
        <span class="field-label">${label}</span>
        <input class="field-input" type="${type}" name="${name}" placeholder="${this.escapeAttribute(placeholder)}" value="${this.escapeAttribute(value)}" autocomplete="${autocomplete}" />
      </label>
    `;
  }

  private renderInterestOption(id: InterestArea, name: string, kicker: string, selected: InterestArea): string {
    return `
      <label class="interest-option">
        <input type="radio" name="interestArea" value="${id}" ${id === selected ? 'checked' : ''} />
        <span>
          <strong>${this.escapeHtml(name)}</strong>
          <small>${this.escapeHtml(kicker)}</small>
        </span>
      </label>
    `;
  }

  private renderLevelOptions(selected: ExperienceLevel): string {
    return `
      <option value="beginner" ${selected === 'beginner' ? 'selected' : ''}>Beginner</option>
      <option value="intermediate" ${selected === 'intermediate' ? 'selected' : ''}>Intermediate</option>
      <option value="advanced" ${selected === 'advanced' ? 'selected' : ''}>Advanced/Expert</option>
    `;
  }

  private renderFilterLevelOptions(selected: JobFilters['experienceLevel']): string {
    return `
      <option value="beginner" ${selected === 'beginner' ? 'selected' : ''}>Beginner</option>
      <option value="intermediate" ${selected === 'intermediate' ? 'selected' : ''}>Intermediate</option>
      <option value="advanced" ${selected === 'advanced' ? 'selected' : ''}>Advanced/Expert</option>
    `;
  }

  private renderNotice(): string {
    return this.notice ? `<div class="notice notice--${this.notice.tone}" role="status">${this.escapeHtml(this.notice.text)}</div>` : '';
  }

  private renderStatCard(label: string, value: string, detail: string, icon: string): string {
    return `
      <article class="stat-card">
        <i class="fas ${icon}"></i>
        <span>${this.escapeHtml(label)}</span>
        <strong>${this.escapeHtml(value)}</strong>
        <small>${this.escapeHtml(detail)}</small>
      </article>
    `;
  }

  private renderCheckbox(name: keyof JobFilters, label: string, checked: boolean): string {
    return `
      <label class="toggle-pill">
        <input type="checkbox" name="${name}" ${checked ? 'checked' : ''} />
        <span>${label}</span>
      </label>
    `;
  }

  private renderAnalysisList(title: string, items: string[], icon: string): string {
    return `
      <article class="glass-panel">
        <div class="panel-heading compact">
          <p class="eyebrow">${title}</p>
          <h2><i class="fas ${icon}"></i> Plan</h2>
        </div>
        <div class="timeline-list slim">
          ${items.map((item, index) => `<div><span>${index + 1}</span><p>${this.escapeHtml(item)}</p></div>`).join('')}
        </div>
      </article>
    `;
  }

  private renderSkillRecommendation(
    skill: string,
    priority: 'High' | 'Medium' | 'Low',
    reason: string,
    sourceJobs: string[],
    learningPath: string[],
    projectIdea: string,
    challenge: string,
  ): string {
    const query = encodeURIComponent(`${skill} roadmap for software developer`);

    return `
      <article class="skill-card">
        <div class="skill-card__head">
          <div>
            <p class="eyebrow">${priority} priority</p>
            <h3>${this.escapeHtml(skill)}</h3>
          </div>
          <span class="priority-pill priority-pill--${priority.toLowerCase()}">${priority}</span>
        </div>
        <p>${this.escapeHtml(reason)}</p>
        <div class="skill-card__jobs">
          ${sourceJobs.slice(0, 3).map((job) => `<span>${this.escapeHtml(job)}</span>`).join('')}
        </div>
        <div class="timeline-list slim">
          ${learningPath.map((step, index) => `<div><span>${index + 1}</span><p>${this.escapeHtml(step)}</p></div>`).join('')}
        </div>
        <div class="skill-card__action">
          <small><strong>Project:</strong> ${this.escapeHtml(projectIdea)}</small>
          <small><strong>Challenge:</strong> ${this.escapeHtml(challenge)}</small>
        </div>
        <a class="btn btn-primary" href="https://www.google.com/search?q=${query}" target="_blank" rel="noreferrer">
          <i class="fas fa-graduation-cap"></i>Learn ${this.escapeHtml(skill)}
        </a>
      </article>
    `;
  }

  private renderResumeInsightCard(insights: ResumeInsights): string {
    const score = insights.ats_score ?? insights.resume_score ?? insights.confidence ?? 0;
    const scoreClass = score >= 80 ? 'ats-badge--high' : score >= 60 ? 'ats-badge--med' : 'ats-badge--low';
    const scoreLabel = score >= 80 ? 'ATS Optimized' : score >= 60 ? 'Competitive Signal' : 'Needs Optimization';
    const scoreColor = score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#f43f5e';
    const sectionScores = insights.section_scores || {};
    const sectionKeys = Object.keys(sectionScores);
    const keywords = insights.keyword_analysis || {
      found_keywords: insights.skills || [],
      missing_keywords: insights.weaknesses || [],
      keyword_density_score: Math.min(100, (insights.skills?.length || 0) * 8),
    };
    const tips = insights.improvement_tips || [];

    const sectionLabels: Record<string, string> = {
      contact_info: 'Contact Details',
      summary: 'Professional Summary',
      work_experience: 'Work & Internships',
      education: 'Education & Degree',
      skills: 'Technical Skills',
      projects: 'Projects & Portfolio',
      certifications: 'Certifications',
    };

    return `
      <div class="ats-dashboard-card">
        <!-- ATS Top Meter -->
        <div class="ats-hero-meter">
          <div class="ats-score-circle" style="--score-pct: ${score}%; --score-color: ${scoreColor};">
            <div class="ats-circle-inner">
              <span class="ats-circle-number">${score}</span>
              <span class="ats-circle-max">/100</span>
            </div>
          </div>
          <div class="ats-hero-info">
            <div class="ats-hero-badge-row">
              <span class="ats-pill ${scoreClass}"><i class="fas fa-robot"></i> ${scoreLabel}</span>
              <span class="ats-pill ats-pill--subtle"><i class="fas fa-shield-halved"></i> Industry Readiness: ${insights.industry_readiness_score || score}%</span>
            </div>
            <p class="ats-recruiter-summary">${this.escapeHtml(insights.summary)}</p>
            ${insights.fileName ? `<div class="ats-file-meta"><i class="fas fa-file-pdf"></i> ${this.escapeHtml(insights.fileName)} &bull; Scanned with ATS Engine</div>` : ''}
          </div>
        </div>

        <!-- Section Breakdown Audit -->
        ${sectionKeys.length > 0 ? `
          <div>
            <h4 class="ats-subheading"><i class="fas fa-list-check"></i> Section-by-Section ATS Audit</h4>
            <div class="ats-section-grid">
              ${sectionKeys.map((key) => {
                const item = sectionScores[key];
                if (!item) return '';
                const label = sectionLabels[key] || key.replace(/_/g, ' ').toUpperCase();
                const statusIcon = item.status === 'pass'
                  ? '<i class="fas fa-circle-check text-success"></i>'
                  : item.status === 'warn'
                  ? '<i class="fas fa-triangle-exclamation text-warning"></i>'
                  : '<i class="fas fa-circle-xmark text-danger"></i>';
                const statusBadge = item.status === 'pass'
                  ? '<span class="status-chip chip-pass">Pass</span>'
                  : item.status === 'warn'
                  ? '<span class="status-chip chip-warn">Review</span>'
                  : '<span class="status-chip chip-fail">Action</span>';
                return `
                  <div class="ats-audit-item">
                    <div class="ats-audit-item-header">
                      <div class="ats-audit-title">${statusIcon} <strong>${this.escapeHtml(label)}</strong></div>
                      <div class="ats-audit-score"><span>${item.score}/${item.max}</span> ${statusBadge}</div>
                    </div>
                    <p class="ats-audit-feedback">${this.escapeHtml(item.feedback)}</p>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Keyword Diagnostic: Found vs Missing -->
        <div class="ats-keywords-container">
          <div class="ats-keywords-col">
            <h4 class="ats-subheading"><i class="fas fa-check-double" style="color: #34d399;"></i> Detected Skills (${keywords.found_keywords.length})</h4>
            <div class="pill-list">
              ${keywords.found_keywords.slice(0, 14).map((k) => `<span class="pill-detected"><i class="fas fa-check"></i> ${this.escapeHtml(k)}</span>`).join('')}
              ${keywords.found_keywords.length === 0 ? '<span class="muted-copy">No technical keywords detected.</span>' : ''}
            </div>
          </div>
          <div class="ats-keywords-col">
            <h4 class="ats-subheading"><i class="fas fa-bullseye" style="color: #fbbf24;"></i> Recommended ATS Keywords (${keywords.missing_keywords.length})</h4>
            <div class="pill-list">
              ${keywords.missing_keywords.slice(0, 8).map((k) => `<span class="pill-missing"><i class="fas fa-plus"></i> ${this.escapeHtml(k)}</span>`).join('')}
              ${keywords.missing_keywords.length === 0 ? '<span style="color: #34d399;"><i class="fas fa-check-circle"></i> High keyword coverage!</span>' : ''}
            </div>
          </div>
        </div>

        <!-- Actionable Improvement Tips -->
        ${tips.length > 0 ? `
          <div>
            <h4 class="ats-subheading"><i class="fas fa-wand-magic-sparkles" style="color: #818cf8;"></i> Priority ATS Optimization Tips</h4>
            <div class="ats-tips-list">
              ${tips.slice(0, 5).map((tip) => {
                const priorityClass = tip.priority === 'high' ? 'tip-priority-high' : tip.priority === 'medium' ? 'tip-priority-med' : 'tip-priority-low';
                const priorityLabel = tip.priority.toUpperCase();
                return `
                  <div class="ats-tip-row ${priorityClass}">
                    <span class="tip-priority-badge">${priorityLabel}</span>
                    <span class="tip-text">${this.escapeHtml(tip.tip)}</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Target Roles & Projects -->
        <div class="mini-columns" style="margin-top: 8px;">
          <div>
            <strong><i class="fas fa-briefcase text-muted"></i> Recommended Target Roles</strong>
            ${(insights.recommended_roles || []).slice(0, 3).map((r) => `<small class="ats-meta-pill"><i class="fas fa-arrow-right"></i> ${this.escapeHtml(r)}</small>`).join('')}
            ${(!insights.recommended_roles || insights.recommended_roles.length === 0) ? '<small class="ats-meta-pill">Software Engineer</small>' : ''}
          </div>
          <div>
            <strong><i class="fas fa-folder-tree text-muted"></i> Highlighted Projects</strong>
            ${(insights.projects || []).slice(0, 3).map((p) => {
              const name = typeof p === 'string' ? p : p.name || 'Technical Project';
              return `<small class="ats-meta-pill"><i class="fas fa-code-commit"></i> ${this.escapeHtml(name)}</small>`;
            }).join('')}
            ${(!insights.projects || insights.projects.length === 0) ? '<small class="ats-meta-pill">Upload richer resume for project parsing</small>' : ''}
          </div>
        </div>
      </div>
    `;
  }

  private buildLocalRoadmap(session: UserSession): RoadmapProgress {
    return buildLocalRoadmapProgress(session.preferences.interestArea, session.id);
  }

  private async loadRoadmapData(force = false) {
    if (!this.session) return;
    if (this.isRoadmapLoading) return;
    if (this.roadmapProgress && !force) return;

    this.isRoadmapLoading = true;
    try {
      const nextProgress = await getRoadmapProgress(this.session);
      this.roadmapProgress = nextProgress;
      if (nextProgress.weeks.length > 0) {
        this.selectedRoadmapWeek = Math.min(this.selectedRoadmapWeek, nextProgress.weeks.length);
      }
      if (this.activeSection === 'roadmap') {
        this.render();
      }
    } catch (error) {
      console.warn('Failed to load interactive roadmap.', error);
      this.roadmapProgress = this.buildLocalRoadmap(this.session);
      if (this.activeSection === 'roadmap') {
        this.render();
      }
    } finally {
      this.isRoadmapLoading = false;
    }
  }

  private async handleRoadmapToggle(week: number, problemId: string, solved: boolean) {
    if (!this.session) return;
    try {
      const nextProgress = await toggleRoadmapProblem(this.session, week, problemId, solved);
      this.roadmapProgress = nextProgress;
      this.notice = { tone: 'success', text: solved ? 'Roadmap progress saved.' : 'Roadmap item reopened.' };
      this.render();
    } catch (error) {
      console.warn('Failed to update roadmap progress.', error);
    }
  }

  private sectionTitle(section: DashboardSection): string {
    const found = SECTION_META.find((item) => item.id === section);
    return found?.label ?? 'Overview';
  }

  private parseInterest(value: FormDataEntryValue | null): InterestArea {
    return INTEREST_AREAS.some((track) => track.id === value) ? (value as InterestArea) : 'frontend';
  }

  private parseLevel(value: FormDataEntryValue | null): ExperienceLevel {
    return value === 'intermediate' || value === 'advanced' ? value : 'beginner';
  }

  private parseFilterLevel(value: FormDataEntryValue | null): JobFilters['experienceLevel'] {
    return value === 'beginner' || value === 'intermediate' || value === 'advanced' ? value : 'all';
  }

  private escapeHtml(value: string): string {
    return value
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  private escapeAttribute(value: string): string {
    return this.escapeHtml(value);
  }

  private async checkDailyLoginXP() {
    if (!this.session) return;
    try {
      const { session: updatedSession, award } = await claimDailyLoginXP(this.session);
      this.session = updatedSession;
      if (award?.awarded) {
        this.triggerXPToast(`+${award.xpAwarded} XP Daily Login Bonus! (Day ${award.streak?.currentStreak || 1} Streak)`, award.xpAwarded, 'fa-calendar-check');
        if (award.streakMilestoneReached) {
          setTimeout(() => {
            this.triggerXPToast(`🔥 +500 XP (7-Day Streak Milestone Reached!)`, 500, 'fa-fire');
          }, 600);
        }
        if (award.levelUp) {
          setTimeout(() => {
            this.triggerLevelUp(award.newLevel, award.levelsGained);
          }, 800);
        }
        this.render();
      }
    } catch (err) {
      console.warn('Daily login check error:', err);
    }
  }

  private triggerXPToast(text: string, xp: number, icon = 'fa-bolt') {
    const id = this.nextToastId++;
    const item = { id, text, xp, icon };
    this.activeXPToasts.push(item);

    const container = this.root.querySelector('.xp-toast-container');
    if (container) {
      const toastEl = document.createElement('div');
      toastEl.className = 'xp-toast';
      toastEl.innerHTML = `
        <span class="xp-toast-icon"><i class="fas ${icon}"></i></span>
        <span class="xp-toast-text">${this.escapeHtml(text)}</span>
        <span class="xp-toast-badge">+${xp} XP</span>
      `;
      container.appendChild(toastEl);
      setTimeout(() => {
        toastEl.classList.add('xp-toast--fadeout');
        setTimeout(() => toastEl.remove(), 400);
      }, 3500);
    }

    setTimeout(() => {
      this.activeXPToasts = this.activeXPToasts.filter((t) => t.id !== id);
    }, 4000);
  }

  private triggerLevelUp(level: number, levelsGained: number) {
    this.levelUpCelebration = { level, levelsGained };
    triggerConfetti();
    this.render();
  }

  private renderLevelUpModal(): string {
    if (!this.levelUpCelebration) return '';
    const { level, levelsGained } = this.levelUpCelebration;
    const rankInfo = getLevelRankInfo(level);

    return `
      <div class="levelup-overlay" id="levelUpOverlay">
        <div class="levelup-modal">
          <button class="levelup-close-btn" id="closeLevelUpBtn" aria-label="Close">&times;</button>
          <div class="levelup-sparkles">
            <i class="fas fa-sparkles"></i>
            <i class="fas fa-star"></i>
            <i class="fas fa-bolt"></i>
          </div>
          <p class="levelup-eyebrow">CONGRATULATIONS!</p>
          <h2 class="levelup-heading">LEVEL UP!</h2>
          <div class="levelup-badge-wrap">
            <div class="levelup-badge xp-hud-level-badge--${rankInfo.tier}">
              <span class="levelup-badge-number">${level}</span>
              <span class="levelup-badge-tier">${rankInfo.title}</span>
            </div>
          </div>
          <p class="levelup-desc">
            You advanced <strong>${levelsGained > 1 ? `${levelsGained} levels` : 'to the next level'}</strong> on your path to Level 100!
            Keep building consistent algorithmic habits.
          </p>
          <div class="levelup-actions">
            <button class="btn btn-primary btn-lg" id="dismissLevelUpBtn" type="button">
              <i class="fas fa-rocket"></i> Keep Leveling Up
            </button>
          </div>
        </div>
      </div>
    `;
  }

  private renderXPToastContainer(): string {
    return `<div class="xp-toast-container"></div>`;
  }

  private async loadXPHistory() {
    if (!this.session) return;
    try {
      this.isXPHistoryLoading = true;
      const history = await fetchXPHistory(this.session);
      if (history?.transactions) {
        this.xpHistory = history.transactions;
      }
    } catch (err) {
      console.warn('Failed to load XP history:', err);
    } finally {
      this.isXPHistoryLoading = false;
      this.render();
    }
  }

  private renderXPAuditTable(): string {
    if (this.isXPHistoryLoading) {
      return '<div style="text-align: center; padding: 2rem; color: var(--text-muted);"><i class="fas fa-spinner fa-spin"></i> Loading XP transaction audit log...</div>';
    }
    if (!this.xpHistory || this.xpHistory.length === 0) {
      return `
        <div style="text-align: center; padding: 2rem 1rem; color: var(--text-muted);">
          <div style="font-size: 2rem; margin-bottom: 0.5rem; opacity: 0.4;"><i class="fas fa-receipt"></i></div>
          <p style="margin: 0;">No recorded XP transactions yet. Solve DSA questions, log in daily, and maintain streaks to earn XP!</p>
        </div>
      `;
    }
    return `
      <div class="roadmap-table-wrapper" style="margin-top: 0.75rem;">
        <div class="roadmap-table">
          <div class="roadmap-table__head" style="grid-template-columns: 1.4fr 1.6fr 1fr 1fr 1.5fr;">
            <span>Timestamp</span>
            <span>Activity</span>
            <span>XP Earned</span>
            <span>Balance XP</span>
            <span>Details</span>
          </div>
          ${this.xpHistory.map((tx) => {
            const dateStr = tx.createdAt
              ? new Date(tx.createdAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : 'Recent';
            const badge = getXPActivityBadge(tx.source);
            const detail = tx.metadata?.title || tx.metadata?.slug || tx.sourceId || 'DevPath Progression';
            return `
              <div class="roadmap-table__row" style="grid-template-columns: 1.4fr 1.6fr 1fr 1fr 1.5fr; align-items: center;">
                <span style="font-size: 0.825rem; color: var(--text-muted);">${dateStr}</span>
                <span><span class="xp-activity-badge xp-activity-badge--${badge.cssClass}"><i class="fas ${badge.icon}"></i> ${badge.label}</span></span>
                <span style="font-weight: 700; color: #10b981;">+${tx.xpAwarded} XP</span>
                <span style="font-weight: 600; color: var(--text-heading);">${tx.resultingXP.toLocaleString()} XP</span>
                <span style="font-size: 0.85rem; color: var(--text-muted); text-overflow: ellipsis; overflow: hidden; white-space: nowrap;" title="${this.escapeAttribute(detail)}">${this.escapeHtml(detail)}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }
}

const appRoot = document.querySelector<HTMLElement>('#app');

if (!appRoot) {
  throw new Error('App root not found.');
}

new DevPathApp(appRoot);
