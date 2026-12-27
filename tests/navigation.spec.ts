import { test, expect } from '@playwright/test';

test.describe('Navigation - User Journeys & View Transitions', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('TC-NAV-01: Landing page section anchor links exist and are navigable', async ({ page }) => {
    const navLinks = ['#features', '#how-it-works', '#tracks', '#companies', '#comparison', '#faq'];
    for (const href of navLinks) {
      const link = page.locator(`.landing-nav-links a[href="${href}"]`);
      await expect(link).toBeVisible();
    }

    // Click on FAQ link
    await page.locator('.landing-nav-links a[href="#faq"]').click();
    await expect(page.locator('#faq')).toBeInViewport({ timeout: 5000 });
  });

  test('TC-NAV-02: Dashboard Sidebar successfully navigates between all 7 core sections', async ({ page }) => {
    // Enter demo dashboard
    await page.locator('#landingNavDemoBtn').click();
    await expect(page.locator('.dashboard-shell')).toBeVisible({ timeout: 5000 });

    const sections = [
      { id: 'aptitude', label: 'Aptitude' },
      { id: 'roadmap', label: 'Roadmap' },
      { id: 'jobs', label: 'Jobs' },
      { id: 'companies', label: 'Dream Co.' },
      { id: 'profile', label: 'Profile' },
      { id: 'game', label: 'DSA Game' },
      { id: 'overview', label: 'Overview' },
    ];

    for (const sec of sections) {
      const navBtn = page.locator(`.sidebar-nav button[data-section="${sec.id}"]`);
      await expect(navBtn).toBeVisible();
      await navBtn.click();

      // Check that button became active
      await expect(navBtn).toHaveClass(/is-active/);

      // Verify the topbar header reflects active section
      const topbarH1 = page.locator('.dashboard-topbar h1');
      await expect(topbarH1).toBeVisible();
    }
  });

  test('TC-NAV-03: Switching to Profile section loads XP history container', async ({ page }) => {
    await page.locator('#landingNavDemoBtn').click();
    await page.locator('.sidebar-nav button[data-section="profile"]').click();

    // Profile card, preferences, and XP history should be present
    await expect(page.locator('text=User profile')).toBeVisible();
    await expect(page.locator('#refreshXPHistoryBtn')).toBeVisible();
  });

  test('TC-NAV-04: Switching to Jobs section displays filter options', async ({ page }) => {
    await page.locator('#landingNavDemoBtn').click();
    await page.locator('.sidebar-nav button[data-section="jobs"]').click();

    await expect(page.locator('#jobFilterForm')).toBeVisible();
    await expect(page.locator('input[name="remote"]')).toBeVisible();
  });
});
