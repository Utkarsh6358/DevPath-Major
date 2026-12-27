import { test, expect } from '@playwright/test';

test.describe('App Navigation Flow', () => {
  test('should complete full navigation cycle: landing → auth → back to landing', async ({ page }) => {
    // 1. Start at landing
    await page.goto('/');
    await expect(page.locator('.landing-page')).toBeVisible();

    // 2. Go to auth
    await page.locator('#landingNavSignInBtn').click();
    await expect(page.locator('.auth-page')).toBeVisible();

    // 3. Switch between auth tabs
    await page.locator('[data-auth-mode="register"]').click();
    await expect(page.locator('#authForm input[name="name"]')).toBeVisible();

    await page.locator('[data-auth-mode="login"]').click();
    await expect(page.locator('#authForm input[name="name"]')).not.toBeVisible();

    await page.locator('[data-auth-mode="forgot"]').click();
    await expect(page.locator('#authForm input[name="password"]')).not.toBeVisible();
  });

  test('should enter demo mode from auth page', async ({ page }) => {
    await page.goto('/');
    await page.locator('#landingNavSignInBtn').click();
    await expect(page.locator('.auth-page')).toBeVisible();

    // Click demo dashboard
    await page.locator('#demoLogin').click();

    // Should transition to either onboarding or dashboard
    await page.waitForSelector('.dashboard-shell, .onboarding-page', { timeout: 10_000 });
  });

  test('should load the page within reasonable time', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/');
    await expect(page.locator('.landing-page')).toBeVisible();
    const loadTime = Date.now() - startTime;

    // Page should load within 10 seconds (dev server with CDN scripts)
    expect(loadTime).toBeLessThan(10000);
  });

  test('should not have console errors on initial load', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    await page.goto('/');
    await expect(page.locator('.landing-page')).toBeVisible();

    // Filter out known harmless errors (e.g., Google GSI script issues in dev)
    const realErrors = errors.filter(
      (e) => !e.includes('google') && !e.includes('gsi') && !e.includes('Failed to load resource')
    );
    expect(realErrors).toHaveLength(0);
  });

  test('should have proper meta description', async ({ page }) => {
    await page.goto('/');
    const metaDesc = await page.locator('meta[name="description"]').getAttribute('content');
    expect(metaDesc).toBeTruthy();
    expect(metaDesc!.length).toBeGreaterThan(20);
  });
});

test.describe('Responsive Layout', () => {
  test('should render landing page on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 }); // iPhone X
    await page.goto('/');
    await expect(page.locator('.landing-page')).toBeVisible();
    await expect(page.locator('.landing-hero__title')).toBeVisible();
  });

  test('should render landing page on tablet viewport', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 }); // iPad
    await page.goto('/');
    await expect(page.locator('.landing-page')).toBeVisible();
  });

  test('should render auth page on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await page.locator('#landingNavSignInBtn').click();
    await expect(page.locator('.auth-page')).toBeVisible();
    await expect(page.locator('.auth-card')).toBeVisible();
  });
});
