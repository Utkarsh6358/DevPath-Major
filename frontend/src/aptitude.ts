import type { UserSession } from './api';

const API_BASE =
  (import.meta.env.VITE_DEVPATH_API_BASE as string | undefined)?.trim() ||
  'http://localhost:3001/api/v1';

export type AptitudeCategoryKey = 'quantitative' | 'logical' | 'verbal';
export type AptitudeMode = 'mixed' | 'topic' | 'difficulty';
export type AptitudeDifficulty = 'Easy' | 'Medium' | 'Hard' | 'mixed';

export interface AptitudeCategory {
  id: AptitudeCategoryKey;
  title: string;
  description: string;
  icon: string;
  color: string;
  totalQuestions: number;
  topicCount: number;
  topics: string[];
  userStats?: {
    sessionsCount: number;
    questionsAttempted: number;
    correctAnswers: number;
    accuracy: number;
    bestScore: string;
    bestScoreNumber: number;
  };
}

export interface AptitudeTopicInfo {
  topic: string;
  total: number;
  easy: number;
  medium: number;
  hard: number;
  userAttempted?: number;
  userCorrect?: number;
  userAccuracy?: number;
}

export interface AptitudeClientQuestion {
  questionIndex: number;
  questionId: number;
  topic: string;
  difficulty: string;
  question: string;
  options: string[];
}

export interface AptitudeActiveSession {
  sessionId: string;
  category: AptitudeCategoryKey;
  mode: AptitudeMode;
  topic: string | null;
  difficulty: AptitudeDifficulty;
  totalQuestions: number;
  questions: AptitudeClientQuestion[];
  startedAt: string;
}

export interface AptitudeReviewQuestion {
  questionId: number;
  topic: string;
  difficulty: string;
  question: string;
  options: string[];
  correctOption: string;
  correctAnswer: string;
  explanation: string;
  selectedOption: string | null;
  isCorrect: boolean;
}

export interface AptitudeSessionResult {
  sessionId: string;
  category: AptitudeCategoryKey;
  score: number;
  maxScore: number;
  correctAnswers: number;
  incorrectAnswers: number;
  unanswered: number;
  accuracy: number;
  xpEarned: number;
  timeSpentSeconds: number;
  completedAt: string;
  questions: AptitudeReviewQuestion[];
  xpResult?: {
    awarded: boolean;
    xpAwarded: number;
    newXP?: number;
    newLevel?: number;
    levelUp?: boolean;
    levelsGained?: number;
  };
}

export interface AptitudeUserStats {
  totalSessions: number;
  totalQuestionsAttempted: number;
  totalCorrect: number;
  totalIncorrect: number;
  totalUnanswered: number;
  overallAccuracy: number;
  totalAptitudeXP: number;
  bestScore: string;
  bestScoreNumber: number;
  averageScore: string;
  categoryStats: Record<string, {
    category: string;
    sessionsCount: number;
    questionsAttempted: number;
    correctAnswers: number;
    incorrectAnswers: number;
    accuracy: number;
    bestScore: string;
    bestScoreNumber: number;
    xpEarned: number;
  }>;
  recentSessions: Array<{
    id: string;
    category: string;
    mode: string;
    topic: string | null;
    score: number;
    accuracy: number;
    xpEarned: number;
    completedAt: string;
  }>;
}

async function requestJson<T>(path: string, token?: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      ...headers,
      ...(init?.headers as Record<string, string> || {}),
    },
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null);
    throw new Error(errorBody?.message || `Request failed with status ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function fetchAptitudeCategories(session?: UserSession | null): Promise<AptitudeCategory[]> {
  try {
    const data = await requestJson<{ categories: AptitudeCategory[] }>(
      '/aptitude/categories',
      session?.token,
    );
    return data.categories;
  } catch (err) {
    console.warn('Failed to fetch categories remotely, using fallback metadata.', err);
    return [
      {
        id: 'quantitative',
        title: 'Quantitative Aptitude',
        description: 'Arithmetic, algebra, percentages, ratios, permutations, and problem-solving fundamentals.',
        icon: 'fa-calculator',
        color: '#3b82f6',
        totalQuestions: 100,
        topicCount: 17,
        topics: ['Percentages', 'Profit, Loss & Discount', 'Time & Work', 'Probability', 'Number System', 'Averages'],
        userStats: { sessionsCount: 0, questionsAttempted: 0, correctAnswers: 0, accuracy: 0, bestScore: '0/50', bestScoreNumber: 0 }
      },
      {
        id: 'logical',
        title: 'Logical Reasoning',
        description: 'Pattern detection, number series, seating arrangements, syllogisms, and deductive reasoning.',
        icon: 'fa-brain',
        color: '#f59e0b',
        totalQuestions: 100,
        topicCount: 11,
        topics: ['Number Series', 'Blood Relations', 'Coding-Decoding', 'Direction Sense', 'Syllogism'],
        userStats: { sessionsCount: 0, questionsAttempted: 0, correctAnswers: 0, accuracy: 0, bestScore: '0/50', bestScoreNumber: 0 }
      },
      {
        id: 'verbal',
        title: 'Verbal Ability',
        description: 'Vocabulary, synonyms, antonyms, idioms, grammar corrections, and reading comprehension.',
        icon: 'fa-spell-check',
        color: '#10b981',
        totalQuestions: 100,
        topicCount: 9,
        topics: ['Synonyms', 'Antonyms', 'Idioms & Phrases', 'Grammar', 'Reading Comprehension'],
        userStats: { sessionsCount: 0, questionsAttempted: 0, correctAnswers: 0, accuracy: 0, bestScore: '0/50', bestScoreNumber: 0 }
      }
    ];
  }
}

export async function fetchAptitudeTopics(
  session: UserSession | null,
  category: AptitudeCategoryKey,
): Promise<AptitudeTopicInfo[]> {
  try {
    const data = await requestJson<{ topics: AptitudeTopicInfo[] }>(
      `/aptitude/topics?category=${category}`,
      session?.token,
    );
    return data.topics;
  } catch (err) {
    console.warn(`Failed to fetch topics for ${category}:`, err);
    return [];
  }
}

export async function startAptitudePracticeSession(
  session: UserSession,
  config: {
    category: AptitudeCategoryKey;
    mode: AptitudeMode;
    topic?: string | null;
    difficulty?: AptitudeDifficulty;
  },
): Promise<AptitudeActiveSession> {
  return await requestJson<AptitudeActiveSession>('/aptitude/session/start', session.token, {
    method: 'POST',
    body: JSON.stringify(config),
  });
}

export async function saveAptitudeAnswer(
  session: UserSession,
  sessionId: string,
  questionId: number,
  selectedOption: string,
): Promise<void> {
  try {
    await requestJson(`/aptitude/session/${sessionId}/answer`, session.token, {
      method: 'POST',
      body: JSON.stringify({ questionId, selectedOption }),
    });
  } catch (err) {
    console.warn('Failed to auto-save answer on remote:', err);
  }
}

export async function submitAptitudePracticeSession(
  session: UserSession,
  sessionId: string,
  answers: Array<{ questionId: number; selectedOption: string }>,
  timeSpentSeconds: number,
): Promise<AptitudeSessionResult> {
  return await requestJson<AptitudeSessionResult>(`/aptitude/session/${sessionId}/submit`, session.token, {
    method: 'POST',
    body: JSON.stringify({ answers, timeSpentSeconds }),
  });
}

export async function fetchAptitudeSessionReview(
  session: UserSession,
  sessionId: string,
): Promise<AptitudeSessionResult> {
  return await requestJson<AptitudeSessionResult>(`/aptitude/session/${sessionId}/review`, session.token);
}

export async function fetchUserAptitudeStats(session: UserSession): Promise<AptitudeUserStats | null> {
  try {
    return await requestJson<AptitudeUserStats>('/aptitude/stats', session.token);
  } catch (err) {
    console.warn('Failed to fetch aptitude stats:', err);
    return null;
  }
}
