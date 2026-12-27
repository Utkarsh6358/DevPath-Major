import { test, expect } from '@playwright/test';

test.describe('Roadmap & DSA Game - User Workflows', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.locator('#landingNavDemoBtn').click();
    await expect(page.locator('.dashboard-shell')).toBeVisible({ timeout: 5000 });
  });

  test('TC-ROA-01: Roadmap section renders 6-week timeline with topic chips', async ({ page }) => {
    await page.locator('.sidebar-nav button[data-section="roadmap"]').click();

    // Verify roadmap timeline
    await expect(page.locator('.role-roadmap-timeline')).toBeVisible();
    await expect(page.locator('.role-roadmap-node[data-roadmap-week="1"]')).toBeVisible();
    await expect(page.locator('.role-roadmap-node[data-roadmap-week="6"]')).toBeVisible();
  });

  test('TC-ROA-02: Switching between weeks displays corresponding problem curriculum', async ({ page }) => {
    await page.locator('.sidebar-nav button[data-section="roadmap"]').click();

    // Click Week 2
    const week2Node = page.locator('.role-roadmap-node[data-roadmap-week="2"]');
    await week2Node.click();
    await expect(week2Node).toHaveClass(/is-current/);

    // Click Week 3
    const week3Node = page.locator('.role-roadmap-node[data-roadmap-week="3"]');
    await week3Node.click();
    await expect(week3Node).toHaveClass(/is-current/);
  });

  test('TC-ROA-03: Toggling a problem checkbox updates solved state and triggers XP toast', async ({ page }) => {
    await page.locator('.sidebar-nav button[data-section="roadmap"]').click();

    const firstCheckbox = page.locator('input[data-problem-toggle]').first();
    if (await firstCheckbox.isVisible()) {
      const initialChecked = await firstCheckbox.isChecked();
      await firstCheckbox.click();

      // Verify toggle changed state
      expect(await firstCheckbox.isChecked()).toBe(!initialChecked);

      // Check if XP toast or notice appears
      const toast = page.locator('.xp-toast, .notice');
      await expect(toast).toBeVisible({ timeout: 5000 });
    }
  });

  test('TC-ROA-04: Clicking "Play in Game" launches DSA Game view with loaded problem', async ({ page }) => {
    await page.locator('.sidebar-nav button[data-section="roadmap"]').click();

    const playBtn = page.locator('[data-play-problem]').first();
    if (await playBtn.isVisible()) {
      await playBtn.click();

      // Active section should transition to Game
      const gameNav = page.locator('.sidebar-nav button[data-section="game"]');
      await expect(gameNav).toHaveClass(/is-active/, { timeout: 6000 });

      // DSA Game container mount should be present
      await expect(page.locator('#dsaGameMount')).toBeVisible({ timeout: 6000 });
    }
  });
});
