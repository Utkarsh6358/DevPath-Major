import { test, expect } from '@playwright/test';

test.describe('Landing Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load landing page with correct title', async ({ page }) => {
    await expect(page).toHaveTitle(/DevPath/);
  });

  test('should display the DevPath brand in header', async ({ page }) => {
    const brand = page.locator('.landing-brand__name strong');
    await expect(brand).toHaveText('DevPath');
  });

  test('should display hero section with main heading', async ({ page }) => {
    const heroTitle = page.locator('.landing-hero__title');
    await expect(heroTitle).toBeVisible();
    await expect(heroTitle).toContainText('Dream Job Offers');
  });

  test('should display hero subtitle with app description', async ({ page }) => {
    const subtitle = page.locator('.landing-hero__subtitle');
    await expect(subtitle).toBeVisible();
    await expect(subtitle).toContainText('personalized career cockpit');
  });

  test('should show navigation links', async ({ page }) => {
    const navLinks = page.locator('.landing-nav-links .nav-link');
    await expect(navLinks).toHaveCount(6);

    // Verify key nav items exist
    await expect(navLinks.nth(0)).toHaveText('Features');
    await expect(navLinks.nth(1)).toHaveText('How It Works');
    await expect(navLinks.nth(2)).toHaveText('Tracks');
    await expect(navLinks.nth(3)).toContainText('Dream Co.');
    await expect(navLinks.nth(4)).toContainText('Why DevPath');
    await expect(navLinks.nth(5)).toHaveText('FAQ');
  });

  test('should show Sign In and Get Started buttons when not logged in', async ({ page }) => {
    const signInBtn = page.locator('#landingNavSignInBtn');
    const getStartedBtn = page.locator('#landingNavGetStartedBtn');
    const demoBtn = page.locator('#landingNavDemoBtn');

    await expect(signInBtn).toBeVisible();
    await expect(getStartedBtn).toBeVisible();
    await expect(demoBtn).toBeVisible();
  });

  test('should navigate to auth page when Sign In is clicked', async ({ page }) => {
    await page.locator('#landingNavSignInBtn').click();
    // Should render the auth view
    await expect(page.locator('.auth-page')).toBeVisible();
    await expect(page.locator('.auth-card')).toBeVisible();
  });

  test('should navigate to auth page when Get Started is clicked', async ({ page }) => {
    await page.locator('#landingNavGetStartedBtn').click();
    await expect(page.locator('.auth-page')).toBeVisible();
  });

  test('should have a gradient text effect in hero', async ({ page }) => {
    const gradientText = page.locator('.landing-gradient-text');
    await expect(gradientText).toBeVisible();
    await expect(gradientText).toHaveText('Dream Job Offers.');
  });

  test('should have ambient glow orbs for visual effect', async ({ page }) => {
    const orbs = page.locator('.ambient-glow');
    await expect(orbs).toHaveCount(3);
  });
});
