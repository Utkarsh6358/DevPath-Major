import type { DsaGameEvent } from './dsaGame';

const REMOTE_API_BASE =
  (import.meta.env.VITE_DEVPATH_API_BASE as string | undefined)?.trim() ||
  'http://localhost:3000/api/v1';

const STORAGE_KEYS = {
  session: 'devpath.session.v2',
  localUsers: 'devpath.local-users.v2',
  resetRequests: 'devpath.reset-requests.v2',
} as const;

export type AuthMode = 'login' | 'register';
export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';
export type InterestArea =
  | 'frontend'
  | 'backend'
  | 'fullstack'
  | 'cybersecurity'
  | 'networks'
  | 'aiml'
  | 'datascience'
  | 'devops'
  | 'competitive'
  | 'gaming';

export type DashboardSection = 'overview' | 'game' | 'roadmap' | 'jobs' | 'companies' | 'profile';

export interface AuthPayload {
  name?: string;
  email: string;
  password: string;
  interestArea?: InterestArea;
  experienceLevel?: ExperienceLevel;
}

export interface ResumeInsights {
  fileName?: string;
  uploadedAt?: string;
  skills: string[];
  technologies: string[];
  technical_skills: string[];
  soft_skills: string[];
  frameworks: string[];
  languages: string[];
  experience: string[];
  experience_level: string;
  projects: any[];
  weaknesses: string[];
  weakAreas: string[];
  summary: string;
  confidence: number;
  resume_score: number;
  industry_readiness_score: number;
  recommended_roles: string[];
  skill_gaps: any[];
  learning_roadmap: string[];
  suggested_projects: string[];
  career_recommendations: string[];
}

export interface UserPreferences {
  interestArea: InterestArea;
  experienceLevel: ExperienceLevel;
  weeklyHours: number;
  dreamCompanies: string[];
  goal: string;
}

export interface GameAttempt {
  id: string;
  slug: string;
  title: string;
  difficulty: string;
  accuracy: number;
  durationSeconds: number;
  completed: boolean;
  createdAt: string;
}

export interface GameAnalytics {
  currentScore: number;
  highScore: number;
  xp: number;
  streak: number;
  rank: string;
  accuracy: number;
  averageSpeedSeconds: number;
  solvedCount: number;
  attempts: GameAttempt[];
  growth: Array<{ label: string; value: number }>;
  achievements: Achievement[];
}

export interface Achievement {
  id: string;
  title: string;
  detail: string;
  unlocked: boolean;
}

export interface UserSession {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  token?: string;
  source: 'remote' | 'local';
  joinedAt: string;
  onboardingComplete: boolean;
  preferences: UserPreferences;
  resumeInsights: ResumeInsights;
  analytics: GameAnalytics;
}

export interface LearningTrack {
  id: InterestArea;
  name: string;
  kicker: string;
  summary: string;
  roleTarget: string;
  skills: string[];
  roadmap: string[];
  challenges: string[];
  projects: string[];
}

export interface DashboardData {
  aiPowered?: boolean;
  track: LearningTrack;
  skillScore: number;
  readiness: number;
  confidence: number;
  weakAreas: string[];
  nextObjectives: string[];
  recommendedTopics: string[];
  roadmap: string[];
  projects: string[];
  challenges: string[];
  notifications: string[];
}

export interface JobFilters {
  remote: boolean;
  internship: boolean;
  fullTime: boolean;
  experienceLevel: ExperienceLevel | 'all';
}

export interface JobListing {
  id: string;
  title: string;
  company: string;
  salaryRange: string;
  requiredSkills: string[];
  matchPercentage: number;
  applyLink: string;
  type: 'Internship' | 'Full-time' | 'Contract';
  remote: boolean;
  level: ExperienceLevel;
}

export interface SkillRecommendation {
  skill: string;
  priority: 'High' | 'Medium' | 'Low';
  reason: string;
  sourceJobs: string[];
  learningPath: string[];
  projectIdea: string;
  challenge: string;
}

export interface CompanyAnalysis {
  company: string;
  probability: number;
  matchSummary: string;
  lacking: string[];
  improvementPlan: string[];
  learningPath: string[];
  mockPrep: string[];
}

interface LocalUserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  avatarUrl?: string;
  joinedAt: string;
  onboardingComplete: boolean;
  preferences: UserPreferences;
  resumeInsights: ResumeInsights;
  analytics: GameAnalytics;
}

interface RemoteAuthResponse {
  _id: string;
  name: string;
  email: string;
  token: string;
  avatarUrl?: string;
  onboardingComplete?: boolean;
  preferences?: Partial<UserPreferences>;
  resumeInsights?: Partial<ResumeInsights>;
  analytics?: Partial<GameAnalytics>;
}

class RemoteUnavailableError extends Error {}

export const INTEREST_AREAS: LearningTrack[] = [
  {
    id: 'frontend',
    name: 'Frontend Development',
    kicker: 'UI engineering',
    summary: 'Build responsive, accessible, API-driven interfaces with strong product polish.',
    roleTarget: 'junior frontend role',
    skills: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Accessibility'],
    roadmap: ['HTML/CSS depth', 'TypeScript UI state', 'React patterns', 'API integration', 'Performance and accessibility'],
    challenges: ['DOM event puzzle', 'Responsive layout kata', 'React state refactor'],
    projects: ['Portfolio dashboard', 'Component library', 'API-backed coding tracker'],
  },
  {
    id: 'backend',
    name: 'Backend Development',
    kicker: 'APIs and data',
    summary: 'Design secure APIs, persistence layers, auth flows, and scalable service contracts.',
    roleTarget: 'junior backend role',
    skills: ['Node.js', 'Express', 'MongoDB', 'SQL', 'JWT', 'System Design'],
    roadmap: ['Node.js fundamentals', 'REST APIs', 'Databases', 'Authentication', 'Caching and queues', 'System design basics'],
    challenges: ['Build auth middleware', 'Design pagination API', 'Model a leaderboard schema'],
    projects: ['Auth service', 'Job board API', 'Realtime game analytics API'],
  },
  {
    id: 'fullstack',
    name: 'Full Stack',
    kicker: 'Product delivery',
    summary: 'Connect frontend craft with backend architecture and ship complete product workflows.',
    roleTarget: 'junior full-stack role',
    skills: ['TypeScript', 'React', 'Node.js', 'Databases', 'Testing', 'Deployment'],
    roadmap: ['Frontend systems', 'Backend APIs', 'Auth and security', 'Testing', 'Deployment', 'Observability'],
    challenges: ['End-to-end CRUD flow', 'JWT protected route', 'Dashboard data aggregation'],
    projects: ['SaaS dashboard', 'Learning platform', 'Realtime coding battle app'],
  },
  {
    id: 'cybersecurity',
    name: 'Cyber Security',
    kicker: 'Secure systems',
    summary: 'Learn web security, threat modeling, defensive coding, and practical vulnerability analysis.',
    roleTarget: 'security internship',
    skills: ['OWASP', 'Networking', 'Linux', 'Threat Modeling', 'Burp Suite', 'Secure Auth'],
    roadmap: ['Networking basics', 'Linux and scripting', 'OWASP Top 10', 'Secure auth', 'CTF practice'],
    challenges: ['Find auth flaw', 'Patch input validation', 'Explain CSRF mitigation'],
    projects: ['Vulnerability lab notes', 'Secure login hardening', 'Mini SIEM dashboard'],
  },
  {
    id: 'networks',
    name: 'Computer Networks',
    kicker: 'Protocols',
    summary: 'Understand how data moves through real systems, from TCP/IP to DNS, HTTP, and routing.',
    roleTarget: 'network-focused software role',
    skills: ['TCP/IP', 'DNS', 'HTTP', 'Routing', 'WebSockets', 'Diagnostics'],
    roadmap: ['OSI and TCP/IP', 'DNS and HTTP', 'Sockets', 'Routing basics', 'Network debugging'],
    challenges: ['Trace request lifecycle', 'Explain WebSocket flow', 'Debug latency scenario'],
    projects: ['Packet visualizer', 'Realtime socket demo', 'Network troubleshooting playbook'],
  },
  {
    id: 'aiml',
    name: 'AI/ML',
    kicker: 'Models and evals',
    summary: 'Build model literacy, data workflows, evaluation loops, and AI-powered product features.',
    roleTarget: 'AI/ML internship',
    skills: ['Python', 'Pandas', 'Scikit-learn', 'Prompting', 'Evaluation', 'RAG'],
    roadmap: ['Python data stack', 'Supervised learning', 'Model metrics', 'LLM apps', 'Evaluation and iteration'],
    challenges: ['Classify dataset', 'Write eval cases', 'Tune retrieval prompt'],
    projects: ['Resume analyzer', 'Challenge recommender', 'RAG study assistant'],
  },
  {
    id: 'datascience',
    name: 'Data Science',
    kicker: 'Insight systems',
    summary: 'Turn messy data into useful analysis, dashboards, predictions, and business decisions.',
    roleTarget: 'data analyst or data science internship',
    skills: ['Python', 'SQL', 'Statistics', 'Pandas', 'Visualization', 'Experimentation'],
    roadmap: ['SQL foundations', 'Pandas workflows', 'Statistics', 'Dashboards', 'Predictive modeling'],
    challenges: ['Clean CSV dataset', 'Build metric chart', 'Interpret correlation'],
    projects: ['Game analytics report', 'Job market dashboard', 'Learning progress forecast'],
  },
  {
    id: 'devops',
    name: 'DevOps',
    kicker: 'Delivery and reliability',
    summary: 'Learn CI/CD, cloud deployment, containers, observability, and production reliability habits.',
    roleTarget: 'cloud or DevOps internship',
    skills: ['Linux', 'Docker', 'CI/CD', 'Cloud', 'Monitoring', 'Scripting'],
    roadmap: ['Linux and shell', 'Docker basics', 'CI/CD pipelines', 'Cloud deploys', 'Monitoring and incidents'],
    challenges: ['Write Dockerfile', 'Fix failed pipeline', 'Design health checks'],
    projects: ['Containerized API', 'Deployable dashboard', 'Observability starter kit'],
  },
  {
    id: 'competitive',
    name: 'Competitive Programming',
    kicker: 'Speed and patterns',
    summary: 'Improve algorithmic reasoning, pattern recognition, implementation speed, and contest stamina.',
    roleTarget: 'algorithm-heavy internship interview',
    skills: ['Arrays', 'Graphs', 'DP', 'Greedy', 'Complexity', 'Contest Strategy'],
    roadmap: ['Core patterns', 'Trees and graphs', 'Greedy', 'Dynamic programming', 'Timed mock sets'],
    challenges: ['Two-pointer sprint', 'Graph traversal drill', 'DP state design'],
    projects: ['Problem diary', 'Contest timer', 'Pattern flashcards'],
  },
  {
    id: 'gaming',
    name: 'Just Gaming/Fun',
    kicker: 'Playful learning',
    summary: 'Keep coding practice game-like while still growing useful programming instincts.',
    roleTarget: 'confident hobby-to-career learner',
    skills: ['Problem Solving', 'JavaScript', 'Game Loops', 'UI Feedback', 'Logic', 'Creativity'],
    roadmap: ['Game controls', 'Scoring systems', 'Puzzle design', 'Animations', 'Shareable mini-games'],
    challenges: ['Add streak animation', 'Create puzzle level', 'Tune scoring curve'],
    projects: ['Coding mini-game', 'Achievement system', 'Animated leaderboard'],
  },
];

const DEFAULT_RESUME_INSIGHTS: ResumeInsights = {
  skills: [],
  technologies: [],
  experience: [],
  projects: [],
  weakAreas: ['Resume not uploaded yet', 'Needs more verified project evidence'],
  summary: 'Upload a resume to unlock a sharper skill profile.',
  confidence: 0,
};

const DEFAULT_ANALYTICS: GameAnalytics = {
  currentScore: 0,
  highScore: 0,
  xp: 0,
  streak: 0,
  rank: 'Unranked',
  accuracy: 0,
  averageSpeedSeconds: 0,
  solvedCount: 0,
  attempts: [],
  growth: [
    { label: 'Run 1', value: 0 },
    { label: 'Run 2', value: 0 },
    { label: 'Run 3', value: 0 },
    { label: 'Run 4', value: 0 },
  ],
  achievements: [
    { id: 'first-run', title: 'First Run', detail: 'Run a test inside DSA Blocks.', unlocked: false },
    { id: 'perfect-order', title: 'Perfect Order', detail: 'Solve a block puzzle with 100% accuracy.', unlocked: false },
    { id: 'speed-builder', title: 'Speed Builder', detail: 'Finish a challenge in under 90 seconds.', unlocked: false },
    { id: 'streak-3', title: 'Three Day Spark', detail: 'Build a streak of 3 solved sessions.', unlocked: false },
  ],
};

const DEFAULT_PREFERENCES: UserPreferences = {
  interestArea: 'frontend',
  experienceLevel: 'beginner',
  weeklyHours: 6,
  dreamCompanies: ['Google', 'Microsoft', 'OpenAI'],
  goal: 'Build consistent coding practice and become job-ready with portfolio-grade projects.',
};

const KEYWORDS = {
  skills: [
    'react',
    'node',
    'express',
    'mongodb',
    'sql',
    'python',
    'java',
    'typescript',
    'javascript',
    'docker',
    'aws',
    'git',
    'linux',
    'machine learning',
    'data science',
    'cyber security',
    'networking',
    'dsa',
    'algorithms',
  ],
  weakAreas: ['testing', 'accessibility', 'system design', 'optimization', 'security', 'deployment', 'databases', 'dsa'],
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: unknown) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function removeStorage(key: string) {
  window.localStorage.removeItem(key);
}

function getTrack(interestArea: InterestArea): LearningTrack {
  return INTEREST_AREAS.find((track) => track.id === interestArea) ?? INTEREST_AREAS[0];
}

function normalizeInterest(value: unknown): InterestArea {
  return INTEREST_AREAS.some((track) => track.id === value) ? (value as InterestArea) : 'frontend';
}

function normalizeLevel(value: unknown): ExperienceLevel {
  return value === 'intermediate' || value === 'advanced' ? value : 'beginner';
}

function normalizePreferences(patch: Partial<UserPreferences> = {}): UserPreferences {
  const hours = Number(patch.weeklyHours ?? DEFAULT_PREFERENCES.weeklyHours);
  return {
    interestArea: normalizeInterest(patch.interestArea),
    experienceLevel: normalizeLevel(patch.experienceLevel),
    weeklyHours: Number.isFinite(hours) && hours > 0 ? hours : DEFAULT_PREFERENCES.weeklyHours,
    dreamCompanies:
      Array.isArray(patch.dreamCompanies) && patch.dreamCompanies.length > 0
        ? patch.dreamCompanies.map((company) => company.trim()).filter(Boolean)
        : [...DEFAULT_PREFERENCES.dreamCompanies],
    goal: patch.goal?.trim() || DEFAULT_PREFERENCES.goal,
  };
}

function normalizeResumeInsights(patch: any = {}): ResumeInsights {
  const technical = Array.isArray(patch.technical_skills) ? patch.technical_skills : [];
  const soft = Array.isArray(patch.soft_skills) ? patch.soft_skills : [];
  const frameworks = Array.isArray(patch.frameworks) ? patch.frameworks : [];
  const languages = Array.isArray(patch.languages) ? patch.languages : [];
  
  const mergedSkills = unique([...(Array.isArray(patch.skills) ? patch.skills : []), ...technical, ...frameworks, ...languages]);
  
  const rawProjects = Array.isArray(patch.projects) ? patch.projects : [];
  const projects = rawProjects.map((p: any) => {
    if (typeof p === 'string') return p;
    if (typeof p === 'object' && p !== null) {
      return p.name ? (p.description ? `${p.name}: ${p.description}` : p.name) : JSON.stringify(p);
    }
    return String(p);
  });

  const weaknesses = Array.isArray(patch.weaknesses) ? patch.weaknesses : [];
  const mergedWeakAreas = unique([...(Array.isArray(patch.weakAreas) ? patch.weakAreas : []), ...weaknesses]);

  return {
    fileName: patch.fileName,
    uploadedAt: patch.uploadedAt,
    skills: mergedSkills,
    technologies: Array.isArray(patch.technologies) ? patch.technologies : [],
    technical_skills: technical,
    soft_skills: soft,
    frameworks: frameworks,
    languages: languages,
    experience: Array.isArray(patch.experience) ? patch.experience : [],
    experience_level: patch.experience_level || "junior",
    projects: projects,
    weaknesses: weaknesses,
    weakAreas: mergedWeakAreas.length > 0 ? mergedWeakAreas : [...DEFAULT_RESUME_INSIGHTS.weakAreas],
    summary: patch.summary?.trim() || patch.recruiter_summary?.trim() || DEFAULT_RESUME_INSIGHTS.summary,
    confidence: clamp(Number(patch.confidence ?? patch.resume_score ?? 0), 0, 100),
    resume_score: clamp(Number(patch.resume_score ?? 0), 0, 100),
    industry_readiness_score: clamp(Number(patch.industry_readiness_score ?? 0), 0, 100),
    recommended_roles: Array.isArray(patch.recommended_roles) ? patch.recommended_roles : [],
    skill_gaps: Array.isArray(patch.skill_gaps) ? patch.skill_gaps : [],
    learning_roadmap: Array.isArray(patch.learning_roadmap) ? patch.learning_roadmap : [],
    suggested_projects: Array.isArray(patch.suggested_projects) ? patch.suggested_projects : [],
    career_recommendations: Array.isArray(patch.career_recommendations) ? patch.career_recommendations : [],
  };
}

function normalizeAnalytics(patch: Partial<GameAnalytics> = {}): GameAnalytics {
  return {
    currentScore: Number(patch.currentScore ?? 0),
    highScore: Number(patch.highScore ?? 0),
    xp: Number(patch.xp ?? 0),
    streak: Number(patch.streak ?? 0),
    rank: patch.rank || 'Unranked',
    accuracy: Number(patch.accuracy ?? 0),
    averageSpeedSeconds: Number(patch.averageSpeedSeconds ?? 0),
    solvedCount: Number(patch.solvedCount ?? 0),
    attempts: Array.isArray(patch.attempts) ? patch.attempts : [],
    growth: Array.isArray(patch.growth) && patch.growth.length > 0 ? patch.growth : [...DEFAULT_ANALYTICS.growth],
    achievements: Array.isArray(patch.achievements) && patch.achievements.length > 0 ? patch.achievements : [...DEFAULT_ANALYTICS.achievements],
  };
}

function createSessionFromRecord(record: LocalUserRecord, token?: string, source: UserSession['source'] = 'local'): UserSession {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    avatarUrl: record.avatarUrl,
    token,
    source,
    joinedAt: record.joinedAt,
    onboardingComplete: record.onboardingComplete,
    preferences: normalizePreferences(record.preferences),
    resumeInsights: normalizeResumeInsights(record.resumeInsights),
    analytics: normalizeAnalytics(record.analytics),
  };
}

function sessionFromRemote(remote: RemoteAuthResponse, patch: Partial<UserPreferences> = {}): UserSession {
  return {
    id: remote._id,
    name: remote.name,
    email: remote.email.toLowerCase(),
    avatarUrl: remote.avatarUrl,
    token: remote.token,
    source: 'remote',
    joinedAt: new Date().toISOString(),
    onboardingComplete: Boolean(remote.onboardingComplete),
    preferences: normalizePreferences({ ...remote.preferences, ...patch }),
    resumeInsights: normalizeResumeInsights(remote.resumeInsights),
    analytics: normalizeAnalytics(remote.analytics),
  };
}

function persistSession(session: UserSession) {
  writeStorage(STORAGE_KEYS.session, session);
  return session;
}

function readLocalUsers(): LocalUserRecord[] {
  return readStorage<LocalUserRecord[]>(STORAGE_KEYS.localUsers, []);
}

function saveLocalUsers(users: LocalUserRecord[]) {
  writeStorage(STORAGE_KEYS.localUsers, users);
}

function upsertLocalUser(session: UserSession, passwordHash = '') {
  const users = readLocalUsers();
  const index = users.findIndex((user) => user.email === session.email);
  const nextRecord: LocalUserRecord = {
    id: session.id,
    name: session.name,
    email: session.email,
    passwordHash: index >= 0 ? users[index].passwordHash : passwordHash,
    avatarUrl: session.avatarUrl,
    joinedAt: session.joinedAt,
    onboardingComplete: session.onboardingComplete,
    preferences: session.preferences,
    resumeInsights: session.resumeInsights,
    analytics: session.analytics,
  };

  if (index >= 0) {
    users[index] = nextRecord;
  } else {
    users.push(nextRecord);
  }

  saveLocalUsers(users);
}

async function requestJson<T>(path: string, init: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 4500);

  try {
    const response = await fetch(`${REMOTE_API_BASE}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init.headers ?? {}),
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      const body = await response.json().catch(() => null);
      const message = typeof body?.message === 'string' ? body.message : `Request failed with status ${response.status}.`;
      if (response.status >= 500 || response.status === 404) {
        throw new RemoteUnavailableError(message);
      }
      throw new Error(message);
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof RemoteUnavailableError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new RemoteUnavailableError('The backend did not respond in time.');
    }
    if (error instanceof TypeError) {
      throw new RemoteUnavailableError('The backend is not reachable right now.');
    }
    throw error;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

async function hashPassword(password: string): Promise<string> {
  const encoded = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(value)));
}

function titleCase(value: string): string {
  return value
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function unique(values: string[]): string[] {
  return [...new Set(values.map((value) => titleCase(value.trim())).filter(Boolean))];
}

function scoreRank(xp: number): string {
  if (xp >= 2500) return 'Diamond Builder';
  if (xp >= 1400) return 'Platinum Solver';
  if (xp >= 700) return 'Gold Debugger';
  if (xp >= 250) return 'Silver Coder';
  if (xp > 0) return 'Bronze Starter';
  return 'Unranked';
}

function calculateSkillScore(session: UserSession): number {
  const resumeSignal = Math.min(28, session.resumeInsights.skills.length * 4 + session.resumeInsights.projects.length * 5);
  const gameSignal = Math.min(42, session.analytics.accuracy * 0.24 + session.analytics.solvedCount * 4 + session.analytics.streak * 2);
  const levelSignal = session.preferences.experienceLevel === 'advanced' ? 22 : session.preferences.experienceLevel === 'intermediate' ? 14 : 6;
  const paceSignal = Math.min(8, session.preferences.weeklyHours * 0.6);
  return clamp(resumeSignal + gameSignal + levelSignal + paceSignal, 8, 98);
}

function calculateReadiness(session: UserSession): number {
  const track = getTrack(session.preferences.interestArea);
  const known = new Set([...session.resumeInsights.skills, ...session.resumeInsights.technologies].map((item) => item.toLowerCase()));
  const coverage = track.skills.filter((skill) => known.has(skill.toLowerCase())).length / track.skills.length;
  return clamp(calculateSkillScore(session) * 0.62 + coverage * 28 + session.analytics.accuracy * 0.1, 5, 96);
}

function inferWeakAreas(session: UserSession): string[] {
  const track = getTrack(session.preferences.interestArea);
  const known = new Set([...session.resumeInsights.skills, ...session.resumeInsights.technologies].map((item) => item.toLowerCase()));
  const missingTrackSkills = track.skills.filter((skill) => !known.has(skill.toLowerCase())).slice(0, 3);
  const gameAreas = session.analytics.accuracy < 70 ? ['DSA accuracy'] : [];
  const speedAreas = session.analytics.averageSpeedSeconds > 240 ? ['Problem-solving speed'] : [];
  return unique([...missingTrackSkills, ...gameAreas, ...speedAreas, ...session.resumeInsights.weakAreas]).slice(0, 6);
}

export function loadStoredSession(): UserSession | null {
  const raw = readStorage<Partial<UserSession> | null>(STORAGE_KEYS.session, null);
  if (!raw || typeof raw.email !== 'string' || typeof raw.name !== 'string') {
    return null;
  }

  const session: UserSession = {
    id: typeof raw.id === 'string' ? raw.id : `local-${crypto.randomUUID()}`,
    name: raw.name,
    email: raw.email.toLowerCase(),
    avatarUrl: raw.avatarUrl,
    token: raw.token,
    source: raw.source === 'remote' ? 'remote' : 'local',
    joinedAt: typeof raw.joinedAt === 'string' ? raw.joinedAt : new Date().toISOString(),
    onboardingComplete: Boolean(raw.onboardingComplete),
    preferences: normalizePreferences(raw.preferences),
    resumeInsights: normalizeResumeInsights(raw.resumeInsights),
    analytics: normalizeAnalytics(raw.analytics),
  };

  return persistSession(session);
}

export async function authenticate(mode: AuthMode, payload: AuthPayload): Promise<UserSession> {
  const email = payload.email.trim().toLowerCase();
  const name = payload.name?.trim();
  const password = payload.password.trim();
  const preferencePatch = {
    interestArea: payload.interestArea,
    experienceLevel: payload.experienceLevel,
  };

  if (!email || !password) {
    throw new Error('Please enter both email and password.');
  }
  if (mode === 'register' && !name) {
    throw new Error('Please enter your name before creating an account.');
  }

  try {
    const remote = await requestJson<RemoteAuthResponse>(mode === 'register' ? '/auth/register' : '/auth/login', {
      method: 'POST',
      body: JSON.stringify(mode === 'register' ? { name, email, password, preferences: preferencePatch } : { email, password }),
    });
    return persistSession(sessionFromRemote(remote, preferencePatch));
  } catch (error) {
    if (!(error instanceof RemoteUnavailableError)) {
      throw error;
    }
  }

  const users = readLocalUsers();
  const passwordHash = await hashPassword(password);

  if (mode === 'register') {
    if (users.some((user) => user.email === email)) {
      throw new Error('An account with this email already exists.');
    }

    const session: UserSession = {
      id: `local-${crypto.randomUUID()}`,
      name: name ?? 'DevPath Learner',
      email,
      source: 'local',
      joinedAt: new Date().toISOString(),
      onboardingComplete: false,
      preferences: normalizePreferences(preferencePatch),
      resumeInsights: normalizeResumeInsights(),
      analytics: normalizeAnalytics(),
    };

    upsertLocalUser(session, passwordHash);
    return persistSession(session);
  }

  const user = users.find((entry) => entry.email === email);
  if (!user || user.passwordHash !== passwordHash) {
    throw new Error('Invalid email or password.');
  }

  return persistSession(createSessionFromRecord(user));
}

export async function authenticateWithGoogleToken(token: string): Promise<UserSession> {
  try {
    const remote = await requestJson<RemoteAuthResponse>('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
    return persistSession(sessionFromRemote(remote));
  } catch (error) {
    console.error("Google remote auth failed:", error);
    throw new Error("Google authentication failed. Please try again.");
  }
}

export async function requestPasswordReset(email: string): Promise<string> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail) {
    throw new Error('Enter your email first.');
  }

  try {
    await requestJson('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email: normalizedEmail }),
    });
  } catch {
    const requests = readStorage<string[]>(STORAGE_KEYS.resetRequests, []);
    writeStorage(STORAGE_KEYS.resetRequests, [...requests, normalizedEmail]);
  }

  return 'If an account exists, password reset instructions have been prepared.';
}

export function createDemoSession(): UserSession {
  const session: UserSession = {
    id: 'demo-devpath-user',
    name: 'Aarav Sharma',
    email: 'sample@devpath.app',
    avatarUrl: 'https://api.dicebear.com/8.x/shapes/svg?seed=devpath',
    source: 'local',
    joinedAt: new Date().toISOString(),
    onboardingComplete: true,
    preferences: normalizePreferences({
      interestArea: 'fullstack',
      experienceLevel: 'intermediate',
      weeklyHours: 8,
      dreamCompanies: ['Google', 'Microsoft', 'OpenAI'],
      goal: 'Become ready for a full-stack internship with strong DSA habits.',
    }),
    resumeInsights: normalizeResumeInsights({
      fileName: 'aarav_resume.pdf',
      uploadedAt: new Date().toISOString(),
      skills: ['React', 'Node.js', 'MongoDB', 'TypeScript', 'DSA'],
      technologies: ['Express', 'Git', 'REST APIs', 'Vite'],
      experience: ['Built two full-stack projects', 'Solved 80+ coding problems'],
      projects: ['Realtime coding game', 'Portfolio dashboard', 'Job tracker API'],
      weakAreas: ['System Design', 'Testing', 'Deployment'],
      summary: 'Strong project signal for full-stack work with room to deepen testing, deployment, and system design.',
      confidence: 82,
    }),
    analytics: normalizeAnalytics({
      currentScore: 92,
      highScore: 100,
      xp: 1320,
      streak: 5,
      rank: 'Gold Debugger',
      accuracy: 86,
      averageSpeedSeconds: 142,
      solvedCount: 14,
      attempts: [
        { id: 'a1', slug: 'two-sum', title: 'Two Sum', difficulty: 'Easy', accuracy: 100, durationSeconds: 78, completed: true, createdAt: new Date().toISOString() },
        { id: 'a2', slug: 'valid-parentheses', title: 'Valid Parentheses', difficulty: 'Easy', accuracy: 88, durationSeconds: 136, completed: false, createdAt: new Date().toISOString() },
        { id: 'a3', slug: 'merge-two-sorted-lists', title: 'Merge Two Sorted Lists', difficulty: 'Easy', accuracy: 100, durationSeconds: 211, completed: true, createdAt: new Date().toISOString() },
      ],
      growth: [
        { label: 'Run 1', value: 54 },
        { label: 'Run 2', value: 66 },
        { label: 'Run 3', value: 78 },
        { label: 'Run 4', value: 86 },
      ],
      achievements: [
        { id: 'first-run', title: 'First Run', detail: 'Run a test inside DSA Blocks.', unlocked: true },
        { id: 'perfect-order', title: 'Perfect Order', detail: 'Solve a block puzzle with 100% accuracy.', unlocked: true },
        { id: 'speed-builder', title: 'Speed Builder', detail: 'Finish a challenge in under 90 seconds.', unlocked: true },
        { id: 'streak-3', title: 'Three Day Spark', detail: 'Build a streak of 3 solved sessions.', unlocked: true },
      ],
    }),
  };

  upsertLocalUser(session);
  return persistSession(session);
}

export function signOut() {
  removeStorage(STORAGE_KEYS.session);
}

export async function updateSession(session: UserSession, patch: Partial<UserSession>): Promise<UserSession> {
  const nextSession: UserSession = {
    ...session,
    ...patch,
    preferences: patch.preferences ? normalizePreferences({ ...session.preferences, ...patch.preferences }) : session.preferences,
    resumeInsights: patch.resumeInsights ? normalizeResumeInsights({ ...session.resumeInsights, ...patch.resumeInsights }) : session.resumeInsights,
    analytics: patch.analytics ? normalizeAnalytics({ ...session.analytics, ...patch.analytics }) : session.analytics,
  };

  if (session.source === 'remote' && session.token) {
    try {
      const updatePayload: any = {};
      if (patch.name) updatePayload.name = patch.name;
      if (patch.avatarUrl) updatePayload.avatarUrl = patch.avatarUrl;
      if (patch.preferences) updatePayload.preferences = patch.preferences;
      if (patch.resumeInsights) updatePayload.resumeInsights = patch.resumeInsights;
      if (patch.onboardingComplete !== undefined) updatePayload.onboardingComplete = patch.onboardingComplete;

      if (Object.keys(updatePayload).length > 0) {
        await requestJson('/auth/profile', {
          method: 'PUT',
          headers: { Authorization: `Bearer ${session.token}` },
          body: JSON.stringify(updatePayload),
        });
      }
    } catch (e) {
      console.warn("Failed to sync session update to remote", e);
    }
  }

  upsertLocalUser(nextSession);
  return persistSession(nextSession);
}

export async function completeOnboarding(
  session: UserSession,
  preferences: Partial<UserPreferences>,
  resumeInsights?: ResumeInsights,
): Promise<UserSession> {
  return await updateSession(session, {
    onboardingComplete: true,
    preferences: normalizePreferences({ ...session.preferences, ...preferences }),
    resumeInsights: resumeInsights ?? session.resumeInsights,
  });
}

export async function uploadResumeToAI(session: UserSession, file: File, targetRole?: string): Promise<ResumeInsights> {
  const formData = new FormData();
  formData.append('resume', file);
  if (targetRole) formData.append('target_role', targetRole);

  try {
    const response = await fetch(`${REMOTE_API_BASE}/ai-proxy/resume/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${session.token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`AI upload failed: ${response.statusText}`);
    }

    const data = await response.json();
    const insights = normalizeResumeInsights(data);
    
    // If AI failed to extract JSON properly (returned 0s), use local extraction on the beautifully cleaned text
    if (insights.resume_score === 0 && insights.skills.length === 0) {
      console.warn("AI returned 0 score, falling back to local extraction using cleaned text");
      return analyzeResumeText(file.name, data.raw_text || await file.text());
    }
    
    return insights;
  } catch (error) {
    console.error("Upload to AI failed:", error);
    // Fall back to local text extraction if API fails
    const text = await file.text();
    return analyzeResumeText(file.name, text);
  }
}

export function analyzeResumeText(fileName: string, rawText: string): ResumeInsights {
  const normalized = rawText.toLowerCase();
  const foundSkills = KEYWORDS.skills.filter((keyword) => normalized.includes(keyword));
  const technologies = foundSkills.filter((skill) => !['dsa', 'algorithms', 'cyber security', 'networking'].includes(skill));
  const weakAreas = KEYWORDS.weakAreas.filter((keyword) => !normalized.includes(keyword));
  const projectLines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /project|built|created|developed|dashboard|app|api/i.test(line))
    .slice(0, 5);
  const experienceLines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /intern|experience|worked|freelance|team|college|hackathon/i.test(line))
    .slice(0, 4);
  const confidence = clamp(foundSkills.length * 8 + projectLines.length * 9 + experienceLines.length * 7, 18, 94);

  return {
    fileName,
    uploadedAt: new Date().toISOString(),
    skills: unique(foundSkills),
    technologies: unique(technologies),
    experience: experienceLines.length ? experienceLines : ['No clear experience section detected yet.'],
    projects: projectLines.length ? projectLines : ['No project lines detected yet. Add project impact and tech stack.'],
    weakAreas: unique(weakAreas).slice(0, 5),
    summary:
      foundSkills.length > 0
        ? `Detected ${foundSkills.length} skill signals and ${projectLines.length} project signal(s). The profile is usable for personalized recommendations.`
        : 'The resume was uploaded, but text extraction was limited. Add a text-based PDF/DOC or paste clearer project and skill sections.',
    confidence,
  };
}

export async function recordGameEvent(session: UserSession, event: DsaGameEvent): Promise<UserSession> {
  if (event.type === 'problem_loaded' || event.type === 'order_checked') {
    return session;
  }

  const completed = event.type === 'problem_solved' || event.accuracy === 100;
  const attempt: GameAttempt = {
    id: crypto.randomUUID(),
    slug: event.slug,
    title: event.title,
    difficulty: event.difficulty,
    accuracy: event.accuracy,
    durationSeconds: event.durationSeconds,
    completed,
    createdAt: new Date().toISOString(),
  };
  const attempts = [attempt, ...session.analytics.attempts].slice(0, 20);
  const accuracy = attempts.length ? attempts.reduce((total, item) => total + item.accuracy, 0) / attempts.length : 0;
  const averageSpeedSeconds = attempts.length
    ? attempts.reduce((total, item) => total + item.durationSeconds, 0) / attempts.length
    : 0;
  const xpGain = Math.round(event.accuracy * (completed ? 2 : 0.8));
  const xp = session.analytics.xp + xpGain;
  const solvedCount = session.analytics.solvedCount + (completed ? 1 : 0);
  const streak = completed ? session.analytics.streak + 1 : session.analytics.streak;
  const currentScore = event.accuracy;
  const highScore = Math.max(session.analytics.highScore, currentScore);
  const achievements = session.analytics.achievements.map((achievement) => {
    if (achievement.id === 'first-run') return { ...achievement, unlocked: true };
    if (achievement.id === 'perfect-order') return { ...achievement, unlocked: achievement.unlocked || completed };
    if (achievement.id === 'speed-builder') return { ...achievement, unlocked: achievement.unlocked || event.durationSeconds <= 90 };
    if (achievement.id === 'streak-3') return { ...achievement, unlocked: achievement.unlocked || streak >= 3 };
    return achievement;
  });
  const growth = [...attempts]
    .slice(0, 6)
    .reverse()
    .map((item, index) => ({ label: `Run ${index + 1}`, value: item.accuracy }));

  return await updateSession(session, {
    analytics: {
      currentScore,
      highScore,
      xp,
      streak,
      rank: scoreRank(xp),
      accuracy: clamp(accuracy, 0, 100),
      averageSpeedSeconds: Math.round(averageSpeedSeconds),
      solvedCount,
      attempts,
      growth,
      achievements,
    },
  });
}

export function getDashboardData(session: UserSession): DashboardData {
  const track = getTrack(session.preferences.interestArea);
  const weakAreas = inferWeakAreas(session);
  const skillScore = calculateSkillScore(session);
  const readiness = calculateReadiness(session);
  const recommendedTopics = unique([...weakAreas, ...track.roadmap]).slice(0, 7);

  return {
    track,
    skillScore,
    readiness,
    confidence: clamp((readiness + session.resumeInsights.confidence + session.analytics.accuracy) / 3, 10, 96),
    weakAreas,
    nextObjectives: [
      `Finish one ${track.name.toLowerCase()} challenge this week.`,
      `Improve ${weakAreas[0] ?? track.skills[0]} with focused practice.`,
      `Add one measurable project result to your profile.`,
    ],
    recommendedTopics,
    roadmap: track.roadmap,
    projects: track.projects,
    challenges: track.challenges,
    notifications: [
      session.resumeInsights.confidence > 0 ? 'Resume profile is active.' : 'Upload a resume to sharpen recommendations.',
      session.analytics.streak > 0 ? `${session.analytics.streak} session streak is running.` : 'Start your first streak from the game tab.',
      `${readiness}% ready for a ${track.roleTarget}.`,
    ],
  };
}

export async function getAIJobMatches(session: UserSession, jobRoles: any[]): Promise<any> {
    try {
        const response = await fetch(`${REMOTE_API_BASE}/ai-proxy/match/jobs`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${session.token}`,
            },
            body: JSON.stringify({ job_roles: jobRoles }),
        });
        
        if (!response.ok) throw new Error("AI Job Match API Failed");
        return await response.json();
    } catch (e) {
        console.warn("Falling back to local job matching", e);
        return null;
    }
}

export function getJobRecommendations(session: UserSession, filters: JobFilters): JobListing[] {
  const track = getTrack(session.preferences.interestArea);
  const readiness = calculateReadiness(session);
  const jobPool: JobListing[] = [
    {
      id: 'frontend-intern-remote',
      title: 'Frontend Engineering Intern',
      company: 'PixelForge Labs',
      salaryRange: '$25 - $38/hr',
      requiredSkills: ['React', 'TypeScript', 'CSS', 'Accessibility'],
      matchPercentage: readiness,
      applyLink: 'https://www.linkedin.com/jobs/search/?keywords=frontend%20intern',
      type: 'Internship',
      remote: true,
      level: 'beginner',
    },
    {
      id: 'backend-junior-node',
      title: 'Junior Backend Developer',
      company: 'APIWorks',
      salaryRange: '$70k - $95k',
      requiredSkills: ['Node.js', 'Express', 'MongoDB', 'JWT'],
      matchPercentage: clamp(readiness + (track.id === 'backend' ? 12 : -4), 20, 98),
      applyLink: 'https://www.linkedin.com/jobs/search/?keywords=junior%20backend%20developer',
      type: 'Full-time',
      remote: true,
      level: 'intermediate',
    },
    {
      id: 'fullstack-product',
      title: 'Full Stack Product Engineer',
      company: 'LaunchGrid',
      salaryRange: '$85k - $120k',
      requiredSkills: ['React', 'Node.js', 'Databases', 'Testing'],
      matchPercentage: clamp(readiness + (track.id === 'fullstack' ? 10 : 0), 20, 98),
      applyLink: 'https://www.linkedin.com/jobs/search/?keywords=junior%20full%20stack%20developer',
      type: 'Full-time',
      remote: false,
      level: 'intermediate',
    },
    {
      id: 'ai-ml-intern',
      title: 'AI/ML Intern',
      company: 'ModelCraft',
      salaryRange: '$28 - $45/hr',
      requiredSkills: ['Python', 'Pandas', 'ML', 'Evaluation'],
      matchPercentage: clamp(readiness + (track.id === 'aiml' ? 14 : -8), 15, 96),
      applyLink: 'https://www.linkedin.com/jobs/search/?keywords=ai%20ml%20intern',
      type: 'Internship',
      remote: true,
      level: 'beginner',
    },
    {
      id: 'devops-associate',
      title: 'Associate DevOps Engineer',
      company: 'CloudLane',
      salaryRange: '$78k - $105k',
      requiredSkills: ['Linux', 'Docker', 'CI/CD', 'Cloud'],
      matchPercentage: clamp(readiness + (track.id === 'devops' ? 16 : -10), 15, 95),
      applyLink: 'https://www.linkedin.com/jobs/search/?keywords=associate%20devops%20engineer',
      type: 'Full-time',
      remote: true,
      level: 'intermediate',
    },
  ];

  return jobPool
    .filter((job) => !filters.remote || job.remote)
    .filter((job) => !filters.internship || job.type === 'Internship')
    .filter((job) => !filters.fullTime || job.type === 'Full-time')
    .filter((job) => filters.experienceLevel === 'all' || job.level === filters.experienceLevel)
    .sort((left, right) => right.matchPercentage - left.matchPercentage);
}

export function getJobSkillRecommendations(session: UserSession, jobs: JobListing[]): SkillRecommendation[] {
  const knownSkills = new Set(
    [...session.resumeInsights.skills, ...session.resumeInsights.technologies].map((skill) => skill.toLowerCase()),
  );
  const skillToJobs = new Map<string, string[]>();

  jobs.forEach((job) => {
    job.requiredSkills.forEach((skill) => {
      const key = skill.toLowerCase();
      if (!knownSkills.has(key)) {
        skillToJobs.set(skill, [...(skillToJobs.get(skill) ?? []), job.title]);
      }
    });
  });

  return [...skillToJobs.entries()]
    .map(([skill, sourceJobs]) => {
      const demand = sourceJobs.length;
      const priority: SkillRecommendation['priority'] =
        demand >= 3 ? 'High' : demand === 2 ? 'Medium' : 'Low';

      return {
        skill,
        priority,
        reason: `${skill} appears in ${demand} matching job${demand === 1 ? '' : 's'} and is not strong in your resume profile yet.`,
        sourceJobs,
        learningPath: buildSkillLearningPath(skill),
        projectIdea: buildSkillProjectIdea(skill),
        challenge: buildSkillChallenge(skill),
      };
    })
    .sort((left, right) => {
      const weight = { High: 3, Medium: 2, Low: 1 };
      return weight[right.priority] - weight[left.priority] || right.sourceJobs.length - left.sourceJobs.length;
    })
    .slice(0, 6);
}

function buildSkillLearningPath(skill: string): string[] {
  const normalized = skill.toLowerCase();

  if (normalized.includes('react')) {
    return ['Component patterns', 'State and effects', 'Performance basics', 'Accessible UI polish'];
  }
  if (normalized.includes('node') || normalized.includes('express')) {
    return ['Node request lifecycle', 'Express routes/controllers', 'Validation and errors', 'Auth-protected APIs'];
  }
  if (normalized.includes('mongo') || normalized.includes('database') || normalized.includes('sql')) {
    return ['Schema design', 'Indexes and queries', 'Relationships', 'Data validation'];
  }
  if (normalized.includes('docker') || normalized.includes('ci') || normalized.includes('cloud')) {
    return ['Container basics', 'Environment config', 'CI pipeline', 'Deploy and monitor'];
  }
  if (normalized.includes('python') || normalized.includes('pandas') || normalized.includes('ml')) {
    return ['Python data basics', 'Data cleaning', 'Model/eval loop', 'Notebook-to-app workflow'];
  }
  if (normalized.includes('testing')) {
    return ['Unit test basics', 'Integration tests', 'Mocking APIs', 'Regression checks'];
  }
  if (normalized.includes('accessibility')) {
    return ['Semantic HTML', 'Keyboard flow', 'ARIA when needed', 'Contrast and screen-reader checks'];
  }

  return [`${skill} fundamentals`, 'Build one focused mini-project', 'Practice interview questions', 'Add proof to resume'];
}

function buildSkillProjectIdea(skill: string): string {
  const normalized = skill.toLowerCase();

  if (normalized.includes('react')) return 'Rebuild one dashboard section as reusable React-style components.';
  if (normalized.includes('node') || normalized.includes('express')) return 'Create a protected REST API for job skill recommendations.';
  if (normalized.includes('mongo') || normalized.includes('database') || normalized.includes('sql')) return 'Design and query a user progress and job match schema.';
  if (normalized.includes('docker') || normalized.includes('ci') || normalized.includes('cloud')) return 'Containerize DevPath and add a simple deploy pipeline.';
  if (normalized.includes('python') || normalized.includes('pandas') || normalized.includes('ml')) return 'Analyze game history and predict next weak topic.';
  if (normalized.includes('testing')) return 'Add tests for auth, job matching, and dashboard scoring.';
  if (normalized.includes('accessibility')) return 'Run an accessibility pass on auth and dashboard forms.';

  return `Build a small portfolio proof using ${skill}.`;
}

function buildSkillChallenge(skill: string): string {
  const normalized = skill.toLowerCase();

  if (normalized.includes('react')) return 'Refactor one UI card into data-driven render logic.';
  if (normalized.includes('node') || normalized.includes('express')) return 'Build one endpoint with validation, auth, and error handling.';
  if (normalized.includes('mongo') || normalized.includes('database') || normalized.includes('sql')) return 'Write three queries that power dashboard widgets.';
  if (normalized.includes('docker') || normalized.includes('ci') || normalized.includes('cloud')) return 'Deploy one service with environment variables documented.';
  if (normalized.includes('python') || normalized.includes('pandas') || normalized.includes('ml')) return 'Clean one CSV and produce a skill gap chart.';
  if (normalized.includes('testing')) return 'Write five tests covering happy path and failure path.';
  if (normalized.includes('accessibility')) return 'Navigate auth and dashboard using keyboard only.';

  return `Complete one practical ${skill} exercise and add result to profile.`;
}

export async function getAIDreamCompanyAnalysis(session: UserSession, company: string): Promise<CompanyAnalysis | null> {
    try {
        const response = await fetch(`${REMOTE_API_BASE}/ai-proxy/match/company`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${session.token}`,
            },
            body: JSON.stringify({ company }),
        });
        
        if (!response.ok) throw new Error("AI Company Analysis API Failed");
        const data = await response.json();
        
        return {
            company: data.company,
            probability: data.hiring_probability === 'high' ? 85 : data.hiring_probability === 'medium' ? 50 : 20,
            matchSummary: data.match_summary,
            lacking: data.missing_skills || [],
            improvementPlan: data.improvement_plan || [],
            learningPath: data.recommended_projects || [],
            mockPrep: data.interview_prep || []
        };
    } catch (e) {
        console.warn("Falling back to local company analysis", e);
        return null;
    }
}

export function analyzeDreamCompany(session: UserSession, company: string): CompanyAnalysis {
  const cleanCompany = company.trim() || 'Dream Company';
  const readiness = calculateReadiness(session);
  const brandDifficulty = /google|openai|netflix|amazon|microsoft|meta|apple/i.test(cleanCompany) ? 10 : 3;
  const probability = clamp(readiness - brandDifficulty + session.analytics.solvedCount * 0.8, 5, 88);
  const weakAreas = inferWeakAreas(session).slice(0, 4);
  const track = getTrack(session.preferences.interestArea);

  return {
    company: cleanCompany,
    probability,
    matchSummary: `You currently match ${probability}% of the signal expected for a ${track.name.toLowerCase()} opportunity at ${cleanCompany}.`,
    lacking: weakAreas,
    improvementPlan: [
      `Raise DSA Blocks accuracy above ${Math.max(82, session.analytics.accuracy + 6)}%.`,
      `Ship one ${track.projects[0].toLowerCase()} with clear README metrics.`,
      `Practice behavioral stories around ownership, debugging, and tradeoffs.`,
    ],
    learningPath: track.roadmap.slice(0, 5),
    mockPrep: [
      'Run one timed coding mock per week.',
      'Prepare project deep-dives with architecture diagrams.',
      'Review role-specific system design fundamentals.',
    ],
  };
}

export function formatSeconds(seconds: number): string {
  if (!seconds) return '0s';
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;
  return minutes > 0 ? `${minutes}m ${remaining}s` : `${remaining}s`;
}
