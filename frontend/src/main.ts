import './style.css';
import triggerConfetti from './confetti';
import DsaGame, { type DsaGameEvent } from './dsaGame';
import {
  INTEREST_AREAS,
  analyzeDreamCompany,
  analyzeResumeText,
  authenticate,
  authenticateWithGoogleToken,
  completeOnboarding,
  createDemoSession,
  formatSeconds,
  getDashboardData,
  getJobRecommendations,
  getJobSkillRecommendations,
  loadStoredSession,
  recordGameEvent,
  requestPasswordReset,
  signOut,
  updateSession,
  uploadResumeToAI,
  type AuthMode,
  type CompanyAnalysis,
  type DashboardSection,
  type ExperienceLevel,
  type InterestArea,
  type JobFilters,
  type ResumeInsights,
  type UserPreferences,
  type UserSession,
} from './api';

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
  { id: 'game', label: 'DSA Game', icon: 'fa-gamepad' },
  { id: 'roadmap', label: 'Roadmap', icon: 'fa-route' },
  { id: 'jobs', label: 'Jobs', icon: 'fa-briefcase' },
  { id: 'companies', label: 'Dream Co.', icon: 'fa-building-columns' },
  { id: 'profile', label: 'Profile', icon: 'fa-user-astronaut' },
];

class DevPathApp {
  private root: HTMLElement;
  private session: UserSession | null;
  private authMode: AuthMode | 'forgot';
  private authDraft: AuthDraft;
  private notice: Notice | null;
  private pending: boolean;
  private activeSection: DashboardSection;
  private resumeDraft: ResumeInsights | null;
  private jobFilters: JobFilters;
  private companyDraft: string;
  private companyAnalysis: CompanyAnalysis | null;
  private dsaGame: DsaGame | null;

  constructor(root: HTMLElement) {
    this.root = root;
    this.session = loadStoredSession();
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
    this.render();
  }

  private render() {
    this.destroyGame();
    this.root.innerHTML = !this.session
      ? this.renderAuthView()
      : this.session.onboardingComplete
        ? this.renderAppView(this.session)
        : this.renderOnboardingView(this.session);
    this.attachEvents();
    if (this.session?.onboardingComplete && this.activeSection === 'game') {
      this.mountGame();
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
    `;
  }

  private renderActiveSection(session: UserSession): string {
    if (this.activeSection === 'game') {
      return '<div id="dsaGameMount"></div>';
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

    return `
      <section class="overview-grid">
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
        ${this.renderStatCard('XP Points', `${analytics.xp}`, analytics.rank, 'fa-bolt')}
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
      </section>
    `;
  }

  private renderRoadmapSection(session: UserSession): string {
    const dashboard = getDashboardData(session);

    return `
      <section class="content-grid two-up">
        <article class="glass-panel">
          <div class="panel-heading compact">
            <p class="eyebrow">Personalized roadmap</p>
            <h2>${this.escapeHtml(dashboard.track.name)}</h2>
          </div>
          <div class="timeline-list">
            ${dashboard.roadmap.map((step, index) => `<div><span>0${index + 1}</span><p>${this.escapeHtml(step)}</p></div>`).join('')}
          </div>
        </article>

        <article class="glass-panel">
          <div class="panel-heading compact">
            <p class="eyebrow">Next objectives</p>
            <h2>This week</h2>
          </div>
          <div class="task-list">
            ${dashboard.nextObjectives.map((item) => `<label><input type="checkbox" /> <span>${this.escapeHtml(item)}</span></label>`).join('')}
          </div>
          <div class="panel-heading compact spaced">
            <p class="eyebrow">Suggested projects</p>
            <h2>Portfolio moves</h2>
          </div>
          <div class="card-list">
            ${dashboard.projects.map((project) => `<article><i class="fas fa-diagram-project"></i><span>${this.escapeHtml(project)}</span></article>`).join('')}
          </div>
        </article>

        <article class="glass-panel wide">
          <div class="panel-heading compact">
            <p class="eyebrow">Recommended topics and coding challenges</p>
            <h2>Practice queue</h2>
          </div>
          <div class="queue-grid">
            ${dashboard.recommendedTopics.map((topic) => `<span>${this.escapeHtml(topic)}</span>`).join('')}
            ${dashboard.challenges.map((challenge) => `<span>${this.escapeHtml(challenge)}</span>`).join('')}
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
        </article>
      </section>
    `;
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
        this.activeSection = button.dataset.section as DashboardSection;
        this.notice = null;
        this.render();
      });
    });
    this.root.querySelector<HTMLButtonElement>('#signOutButton')?.addEventListener('click', () => {
      signOut();
      this.session = null;
      this.authMode = 'login';
      this.activeSection = 'overview';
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
      
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response: any) => {
          try {
            this.session = await authenticateWithGoogleToken(response.credential);
            this.pending = false;
            this.notice = { tone: 'success', text: 'Google authentication completed.' };
            this.render();
          } catch (error) {
            this.showError(error);
          }
        }
      });

      window.google.accounts.id.prompt(); // also display the One Tap dialog
    } catch (error) {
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
      this.render();
      
      const insights = await uploadResumeToAI(this.session ?? createDemoSession(), file, this.session?.preferences.interestArea);
      
      if (this.session?.onboardingComplete) {
        this.session = await updateSession(this.session, { resumeInsights: insights });
        this.notice = { tone: 'success', text: 'AI Resume insights generated successfully.' };
      } else {
        this.resumeDraft = insights;
        this.notice = { tone: 'success', text: 'AI scanned your resume for signals.' };
      }
      this.pending = false;
      this.render();
    } catch (error) {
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

  private mountGame() {
    const mount = this.root.querySelector<HTMLElement>('#dsaGameMount');
    if (!mount || !this.session) return;
    this.dsaGame = new DsaGame(mount, {
      onAnalyticsEvent: (event) => this.handleGameEvent(event),
    });
  }

  private async handleGameEvent(event: DsaGameEvent) {
    if (!this.session) return;
    const previousBadges = this.session.analytics.achievements.filter((badge) => badge.unlocked).length;
    this.session = await recordGameEvent(this.session, event);
    const nextBadges = this.session.analytics.achievements.filter((badge) => badge.unlocked).length;
    if (nextBadges > previousBadges || event.type === 'problem_solved') {
      this.notice = { tone: 'success', text: event.type === 'problem_solved' ? 'Perfect solve recorded.' : 'New achievement unlocked.' };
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
    return `
      <div class="resume-card">
        <p>${this.escapeHtml(insights.summary)}</p>
        <div class="resume-score">Confidence <strong>${insights.confidence}%</strong></div>
        <div class="pill-list">
          ${[...insights.skills, ...insights.technologies].slice(0, 10).map((item) => `<span>${this.escapeHtml(item)}</span>`).join('')}
        </div>
        <div class="mini-columns">
          <div><strong>Projects</strong>${insights.projects.slice(0, 3).map((item) => `<small>${this.escapeHtml(item)}</small>`).join('')}</div>
          <div><strong>Weak areas</strong>${insights.weakAreas.slice(0, 3).map((item) => `<small>${this.escapeHtml(item)}</small>`).join('')}</div>
        </div>
      </div>
    `;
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
}

const appRoot = document.querySelector<HTMLElement>('#app');

if (!appRoot) {
  throw new Error('App root not found.');
}

new DevPathApp(appRoot);
