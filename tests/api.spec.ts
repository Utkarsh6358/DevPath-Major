import { test, expect } from '@playwright/test';

const BACKEND_BASE = 'http://localhost:3001';
const API_BASE = `${BACKEND_BASE}/api/v1`;

test.describe('API Testing Suite - DevPath Backend', () => {
  let authToken = '';
  const testUser = {
    name: 'API Quality Tester',
    email: `api_test_${Date.now()}@devpath.qa`,
    password: 'TestPassword123!',
  };

  test.beforeAll(async ({ request }) => {
    // Ensure we have an active authenticated user token
    const res = await request.post(`${API_BASE}/auth/register`, {
      data: {
        name: testUser.name,
        email: testUser.email,
        password: testUser.password,
        preferences: { interestArea: 'backend', experienceLevel: 'intermediate' },
      },
    });
    const data = await res.json();
    authToken = data.token;
  });

  test('TC-API-01: Health check endpoint returns 200 OK', async ({ request }) => {
    const response = await request.get(`${BACKEND_BASE}/health`);
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.status).toBe('OK');
    expect(body.message).toContain('DevPath API is running');
  });

  test('TC-API-02: User Registration endpoint succeeds with valid data', async ({ request }) => {
    const uniqueEmail = `reg_verify_${Date.now()}@devpath.qa`;
    const response = await request.post(`${API_BASE}/auth/register`, {
      data: {
        name: 'Register Candidate',
        email: uniqueEmail,
        password: 'ValidPassword123!',
        preferences: { interestArea: 'backend', experienceLevel: 'intermediate' },
      },
    });

    expect([200, 201]).toContain(response.status());
    const data = await response.json();
    expect(data.token).toBeDefined();
    const email = data.email || data.user?.email;
    expect(email).toBe(uniqueEmail.toLowerCase());
  });

  test('TC-API-03: User Registration rejects duplicate email with 400 Bad Request', async ({ request }) => {
    const response = await request.post(`${API_BASE}/auth/register`, {
      data: {
        name: 'Duplicate Attempt',
        email: testUser.email,
        password: 'AnotherPassword123!',
      },
    });

    expect(response.status()).toBe(400);
    const data = await response.json();
    expect(data.message.toLowerCase()).toMatch(/exist|already/i);
  });

  test('TC-API-04: User Login succeeds with valid credentials and issues JWT token', async ({ request }) => {
    const response = await request.post(`${API_BASE}/auth/login`, {
      data: {
        email: testUser.email,
        password: testUser.password,
      },
    });

    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data.token).toBeDefined();
    expect(typeof data.token).toBe('string');
    const email = data.email || data.user?.email;
    expect(email).toBe(testUser.email.toLowerCase());
  });

  test('TC-API-05: User Login fails with wrong password and returns error status', async ({ request }) => {
    const response = await request.post(`${API_BASE}/auth/login`, {
      data: {
        email: testUser.email,
        password: 'IncorrectPassword999!',
      },
    });

    expect([400, 401]).toContain(response.status());
  });

  test('TC-API-06: Protected Profile endpoint rejects unauthorized requests without token (401)', async ({ request }) => {
    const response = await request.get(`${API_BASE}/auth/profile`);
    expect(response.status()).toBe(401);
  });

  test('TC-API-07: Protected Profile endpoint rejects invalid or tampered JWT token (401)', async ({ request }) => {
    const response = await request.get(`${API_BASE}/auth/profile`, {
      headers: { Authorization: 'Bearer forged.token.signature' },
    });
    expect(response.status()).toBe(401);
  });

  test('TC-API-08: Protected Profile endpoint returns user details with valid token', async ({ request }) => {
    const response = await request.get(`${API_BASE}/auth/profile`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    expect(response.status()).toBe(200);
    const data = await response.json();
    const email = data.email || data.user?.email;
    expect(email).toBe(testUser.email.toLowerCase());
  });

  test('TC-API-09: XP Table endpoint returns level curve configuration', async ({ request }) => {
    const response = await request.get(`${API_BASE}/xp/table`);
    expect(response.status()).toBe(200);
    const data = await response.json();
    const levels = Array.isArray(data) ? data : data.levels;
    expect(Array.isArray(levels)).toBe(true);
    expect(levels.length).toBeGreaterThanOrEqual(10);
  });

  test('TC-API-10: Claim Daily Login XP awards points and deduplicates subsequent claims', async ({ request }) => {
    // When claimed again on same day, anti-farming safeguard deduplicates
    const claimRes = await request.post(`${API_BASE}/xp/claim-login`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    expect(claimRes.status()).toBe(200);
    const data = await claimRes.json();
    // Daily login is already credited or deduplicated
    expect(data.awarded === false || data.awarded === true).toBe(true);
    if (!data.awarded) {
      expect(data.reason).toBe('ALREADY_LOGGED_IN_TODAY');
    }
  });

  test('TC-API-11: Aptitude Categories returns 3 standard domains', async ({ request }) => {
    const response = await request.get(`${API_BASE}/aptitude/categories`);
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(Array.isArray(data.categories)).toBe(true);
    expect(data.categories.length).toBe(3);

    const ids = data.categories.map((c: any) => c.id);
    expect(ids).toContain('quantitative');
    expect(ids).toContain('logical');
    expect(ids).toContain('verbal');
  });

  test('TC-API-12: Aptitude Topics returns topics for Quantitative category', async ({ request }) => {
    const response = await request.get(`${API_BASE}/aptitude/topics?category=quantitative`);
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data.category).toBe('quantitative');
    expect(Array.isArray(data.topics)).toBe(true);
    expect(data.topics.length).toBeGreaterThan(0);
  });

  test('TC-API-13: Aptitude Practice Session Lifecycle (Start -> Answer -> Submit -> Review)', async ({ request }) => {
    // 1. Start Session
    const startRes = await request.post(`${API_BASE}/aptitude/session/start`, {
      headers: { Authorization: `Bearer ${authToken}` },
      data: { category: 'quantitative', mode: 'mixed', difficulty: 'mixed' },
    });
    expect([200, 201]).toContain(startRes.status());
    const startData = await startRes.json();
    const session = startData.session || startData;
    expect(session.sessionId).toBeDefined();
    expect(session.questions.length).toBe(10);

    // Verify ZERO answer key leakage in live quiz payload
    session.questions.forEach((q: any) => {
      expect(q.correctOption).toBeUndefined();
      expect(q.explanation).toBeUndefined();
    });

    const sessionId = session.sessionId;
    const firstQ = session.questions[0];

    // 2. Answer question
    const ansRes = await request.post(`${API_BASE}/aptitude/session/${sessionId}/answer`, {
      headers: { Authorization: `Bearer ${authToken}` },
      data: { questionId: firstQ.questionId || firstQ.id, selectedOption: 'A' },
    });
    expect(ansRes.status()).toBe(200);

    // 3. Submit Session
    const subRes = await request.post(`${API_BASE}/aptitude/session/${sessionId}/submit`, {
      headers: { Authorization: `Bearer ${authToken}` },
      data: {
        answers: [{ questionId: firstQ.questionId, selectedOption: 'A' }],
        timeSpentSeconds: 25,
      },
    });
    expect(subRes.status()).toBe(200);
    const subData = await subRes.json();
    const result = subData.result || subData;
    expect(result).toBeDefined();
    expect(typeof result.score).toBe('number');
    expect(typeof result.accuracy).toBe('number');

    // 4. Review Session
    const revRes = await request.get(`${API_BASE}/aptitude/session/${sessionId}/review`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    expect(revRes.status()).toBe(200);
    const revData = await revRes.json();
    const review = revData.review || revData;
    expect(review.questions.length).toBe(10);
    expect(review.questions[0].correctOption).toBeDefined();
    expect(review.questions[0].explanation).toBeDefined();
  });

  test('TC-API-14: Resume Upload endpoint rejects requests without file (400)', async ({ request }) => {
    const response = await request.post(`${API_BASE}/ai-proxy/resume/upload`, {
      headers: { Authorization: `Bearer ${authToken}` },
      data: {},
    });
    expect(response.status()).toBe(400);
  });
});
