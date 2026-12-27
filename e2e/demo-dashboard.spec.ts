import { test, expect } from '@playwright/test';

/**
 * Helper: Enter demo mode from the landing page.
 * The demo login creates a session without real credentials.
 */
async function enterDemoMode(page: import('@playwright/test').Page) {
  await page.goto('/');
  
  // Click Demo Mode from the landing page nav
  const demoBtn = page.locator('#landingNavDemoBtn');
  if (await demoBtn.isVisible()) {
    await demoBtn.click();
  } else {
    // If redirected to auth page, use the demo button there
    await page.locator('#landingNavSignInBtn').click();
    await page.locator('#demoLogin').click();
  }

  // Wait for either onboarding or dashboard to appear
  await page.waitForSelector('.dashboard-shell, .onboarding-page', { timeout: 10_000 });

  // If onboarding appears, complete it
  const onboarding = page.locator('.onboarding-page');
  if (await onboarding.isVisible()) {
    // Select an interest area (click the first option)
    const interestOption = page.locator('.interest-grid .interest-option').first();
    if (await interestOption.isVisible()) {
      await interestOption.click();
    }
    // Submit onboarding form
    const submitBtn = page.locator('#onboardingForm button[type="submit"]');
    if (await submitBtn.isVisible()) {
      await submitBtn.click();
    }
    await page.waitForSelector('.dashboard-shell', { timeout: 10_000 });
  }
}

test.describe('Demo Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await enterDemoMode(page);
  });

  test('should display the dashboard shell after demo login', async ({ page }) => {
    await expect(page.locator('.dashboard-shell')).toBeVisible();
  });

  test('should show the sidebar with navigation items', async ({ page }) => {
    const sidebar = page.locator('.sidebar');
    await expect(sidebar).toBeVisible();

    // Should have all sidebar nav items
    const navItems = page.locator('.sidebar-nav .nav-item');
    await expect(navItems).toHaveCount(7); // overview, aptitude, game, roadmap, jobs, companies, profile
  });

  test('should show sidebar branding', async ({ page }) => {
    const brand = page.locator('.sidebar-brand strong');
    await expect(brand).toHaveText('DevPath');
  });

  test('should show Overview section by default', async ({ page }) => {
    // Overview nav item should be active
    const overviewNavItem = page.locator('.nav-item[data-section="overview"]');
    await expect(overviewNavItem).toHaveClass(/is-active/);
  });

  test('should display the XP progression HUD in overview', async ({ page }) => {
    const xpHud = page.locator('.xp-progression-hud');
    await expect(xpHud).toBeVisible();
  });

  test('should display readiness percentage', async ({ page }) => {
    const readinessRing = page.locator('.readiness-ring');
    await expect(readinessRing).toBeVisible();
  });

  test('should display stat cards in overview', async ({ page }) => {
    const statCards = page.locator('.stat-card');
    // Should have: Skill Score, DevPath Level, Accuracy, Speed
    expect(await statCards.count()).toBeGreaterThanOrEqual(4);
  });

  test('should display achievements/badges section', async ({ page }) => {
    const badgeGrid = page.locator('.badge-grid');
    await expect(badgeGrid).toBeVisible();
  });

  test('should navigate to DSA Game section', async ({ page }) => {
    await page.locator('.nav-item[data-section="game"]').click();
    // Game mount point should be present
    const gameMount = page.locator('#dsaGameMount');
    await expect(gameMount).toBeVisible();
  });

  test('should navigate to Aptitude section', async ({ page }) => {
    await page.locator('.nav-item[data-section="aptitude"]').click();
    // Wait for the aptitude section to render
    await page.waitForTimeout(500);
    // The active nav item should update
    const aptitudeNavItem = page.locator('.nav-item[data-section="aptitude"]');
    await expect(aptitudeNavItem).toHaveClass(/is-active/);
  });

  test('should navigate to Roadmap section', async ({ page }) => {
    await page.locator('.nav-item[data-section="roadmap"]').click();
    await page.waitForTimeout(500);
    const roadmapNavItem = page.locator('.nav-item[data-section="roadmap"]');
    await expect(roadmapNavItem).toHaveClass(/is-active/);
  });

  test('should navigate to Jobs section', async ({ page }) => {
    await page.locator('.nav-item[data-section="jobs"]').click();
    await page.waitForTimeout(500);
    const jobsNavItem = page.locator('.nav-item[data-section="jobs"]');
    await expect(jobsNavItem).toHaveClass(/is-active/);
  });

  test('should navigate to Dream Company section', async ({ page }) => {
    await page.locator('.nav-item[data-section="companies"]').click();
    await page.waitForTimeout(500);
    const companiesNavItem = page.locator('.nav-item[data-section="companies"]');
    await expect(companiesNavItem).toHaveClass(/is-active/);
  });

  test('should navigate to Profile section', async ({ page }) => {
    await page.locator('.nav-item[data-section="profile"]').click();
    await page.waitForTimeout(500);
    const profileNavItem = page.locator('.nav-item[data-section="profile"]');
    await expect(profileNavItem).toHaveClass(/is-active/);
  });

  test('should display topbar with section title', async ({ page }) => {
    const topbar = page.locator('.dashboard-topbar');
    await expect(topbar).toBeVisible();
  });

  test('should show sign-out button in topbar', async ({ page }) => {
    const signOutBtn = page.locator('#signOutButton');
    await expect(signOutBtn).toBeVisible();
  });

  test('should show status pill indicating sync mode', async ({ page }) => {
    const statusPill = page.locator('.status-pill').first();
    await expect(statusPill).toBeVisible();
  });

  test('should show sidebar user profile', async ({ page }) => {
    const sidebarProfile = page.locator('.sidebar-profile');
    await expect(sidebarProfile).toBeVisible();
  });

  test('should sign out and return to landing page', async ({ page }) => {
    await page.locator('#signOutButton').click();
    // Should return to landing page
    await expect(page.locator('.landing-page')).toBeVisible({ timeout: 5_000 });
  });
});
