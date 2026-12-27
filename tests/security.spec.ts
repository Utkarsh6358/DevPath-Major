import { test, expect } from '@playwright/test';

const BACKEND_BASE = 'http://localhost:3001/api/v1';

test.describe('Security & Vulnerability Assessment', () => {
  test('TC-SEC-01: Protected endpoints strictly enforce JWT Authentication (HTTP 401)', async ({ request }) => {
    const protectedEndpoints = [
      '/auth/profile',
      '/dashboard/me',
      '/xp/profile',
      '/roadmap',
      '/aptitude/stats',
      '/dashboard/jobs',
    ];

    for (const endpoint of protectedEndpoints) {
      const response = await request.get(`${BACKEND_BASE}${endpoint}`);
      expect(response.status()).toBe(401);
    }
  });

  test('TC-SEC-02: Cryptographically forged or corrupted tokens are rejected', async ({ request }) => {
    const forgedToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY2M2U5ZmRhMDNiOGMxMjM0NTY3ODkwMSIsImlhdCI6MTcxNTM2OTYwMH0.fake_signature_devpath';
    const response = await request.get(`${BACKEND_BASE}/auth/profile`, {
      headers: { Authorization: `Bearer ${forgedToken}` },
    });
    expect(response.status()).toBe(401);
  });

  test('TC-SEC-03: Password inputs use type="password" to prevent screen exposure', async ({ page }) => {
    await page.goto('/');
    await page.locator('#landingNavSignInBtn').click();

    const passField = page.locator('input[name="password"]');
    await expect(passField).toHaveAttribute('type', 'password');

    await page.locator('button[data-auth-mode="register"]').click();
    const confirmPassField = page.locator('input[name="confirmPassword"]');
    await expect(confirmPassField).toHaveAttribute('type', 'password');
  });

  test('TC-SEC-04: XSS payload injection in input is escaped and does not execute arbitrary scripts', async ({ page }) => {
    await page.goto('/');
    await page.locator('#landingNavSignInBtn').click();

    let alertTriggered = false;
    page.on('dialog', async (dialog) => {
      alertTriggered = true;
      await dialog.dismiss();
    });

    const xssPayload = '<img src=x onerror="alert(1337)">';
    await page.locator('input[name="email"]').fill(xssPayload);
    await page.locator('input[name="password"]').fill('Secret123!');
    await page.locator('#authForm button[type="submit"]').click();

    await page.waitForTimeout(1000);
    expect(alertTriggered).toBe(false);
  });

  test('TC-SEC-05: Aptitude question bank prevents answer key leakage in live quiz payload', async ({ request }) => {
    // Register temporary user to request a live session
    const regRes = await request.post(`${BACKEND_BASE}/auth/register`, {
      data: {
        name: 'Security Auditor',
        email: `sec_audit_${Date.now()}@devpath.sec`,
        password: 'Password123!',
      },
    });
    const { token } = await regRes.json();

    const sessionRes = await request.post(`${BACKEND_BASE}/aptitude/session/start`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { category: 'quantitative', mode: 'mixed', difficulty: 'mixed' },
    });

    expect([200, 201]).toContain(sessionRes.status());
    const data = await sessionRes.json();
    const questions = data.questions || data.session?.questions || [];

    // Verify none of the questions contain correctOption or explanation
    for (const q of questions) {
      expect(q).not.toHaveProperty('correctOption');
      expect(q).not.toHaveProperty('explanation');
      expect(q).not.toHaveProperty('answer');
    }
  });
});
