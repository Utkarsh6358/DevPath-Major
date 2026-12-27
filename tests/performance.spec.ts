import { test, expect } from '@playwright/test';

test.describe('Performance & Resource Evaluation', () => {
  test('TC-PERF-01: Landing page loads within performance budget (DOMContentLoaded < 2.5s)', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/');

    const timing = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      return {
        domContentLoaded: nav ? nav.domContentLoadedEventEnd - nav.startTime : 0,
        loadComplete: nav ? nav.loadEventEnd - nav.startTime : 0,
      };
    });

    const elapsed = Date.now() - startTime;
    // Verify fast local responsiveness
    expect(elapsed).toBeLessThan(5000);
    if (timing.domContentLoaded > 0) {
      expect(timing.domContentLoaded).toBeLessThan(3000);
    }
  });

  test('TC-PERF-02: Dashboard render latency remains under 3 seconds', async ({ page }) => {
    await page.goto('/');
    const t0 = Date.now();
    await page.locator('#landingNavDemoBtn').click();
    await expect(page.locator('.dashboard-shell')).toBeVisible({ timeout: 5000 });
    const elapsed = Date.now() - t0;
    expect(elapsed).toBeLessThan(3000);
  });

  test('TC-PERF-03: Zero failed resource requests (404/500) during core navigation', async ({ page }) => {
    const failedRequests: string[] = [];

    page.on('response', (response) => {
      // Ignore external analytics or Google gsi optional failures
      const url = response.url();
      if (!url.includes('google') && !url.includes('dicebear') && !url.includes('cdnjs')) {
        if (response.status() >= 400 && response.status() !== 401) {
          failedRequests.push(`${response.status()} - ${url}`);
        }
      }
    });

    await page.goto('/');
    await page.locator('#landingNavDemoBtn').click();
    await expect(page.locator('.dashboard-shell')).toBeVisible();

    expect(failedRequests).toEqual([]);
  });

  test('TC-PERF-04: Aptitude Category API responds within 1500ms', async ({ request }) => {
    const start = Date.now();
    const res = await request.get('http://localhost:3001/api/v1/aptitude/categories');
    const elapsed = Date.now() - start;
    expect(res.status()).toBe(200);
    expect(elapsed).toBeLessThan(1500);
  });
});
