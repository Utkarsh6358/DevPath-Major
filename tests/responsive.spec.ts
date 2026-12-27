import { test, expect } from '@playwright/test';

test.describe('Responsive & Viewport Testing', () => {
  test('TC-RES-01: Desktop Viewport (1280x800) renders full layout without overflow', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    await expect(page.locator('.landing-header')).toBeVisible();
    await expect(page.locator('.landing-nav-links')).toBeVisible();
    await expect(page.locator('#landingNavSignInBtn')).toBeVisible();

    // Check no horizontal scrollbar on body
    const overflowX = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    expect(overflowX).toBe(true);
  });

  test('TC-RES-02: Tablet Viewport (768x1024) adapts layout cleanly', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/');

    await expect(page.locator('.landing-header')).toBeVisible();
    await expect(page.locator('#landingNavDemoBtn')).toBeVisible();

    // Check page width bounds
    const overflowX = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 5);
    expect(overflowX).toBe(true);
  });

  test('TC-RES-03: Mobile Viewport (375x667) renders functional UI without horizontal break', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');

    await expect(page.locator('.landing-brand')).toBeVisible();
    await expect(page.locator('#landingNavDemoBtn')).toBeVisible();

    // Verify Mobile Dashboard
    await page.locator('#landingNavDemoBtn').click();
    await expect(page.locator('.dashboard-shell')).toBeVisible({ timeout: 5000 });

    // Verify main content is visible on mobile
    await expect(page.locator('.dashboard-main')).toBeVisible();

    // Check no horizontal bleed
    const overflowX = await page.evaluate(() => document.body.scrollWidth <= window.innerWidth + 10);
    expect(overflowX).toBe(true);
  });

  test('TC-RES-04: Mobile Auth Form inputs and buttons are touch-friendly', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    await page.locator('#landingNavSignInBtn').click();

    await expect(page.locator('#authForm')).toBeVisible();
    const submitBtn = page.locator('#authForm button[type="submit"]');
    await expect(submitBtn).toBeVisible();

    // Ensure button size meets touch target accessibility (height >= 36px)
    const box = await submitBtn.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      expect(box.height).toBeGreaterThanOrEqual(36);
    }
  });
});
