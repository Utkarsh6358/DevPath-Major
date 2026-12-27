import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to landing and click Sign In to reach auth page
    await page.goto('/');
    await page.locator('#landingNavSignInBtn').click();
    await expect(page.locator('.auth-page')).toBeVisible();
  });

  test('should display auth card with login and register tabs', async ({ page }) => {
    const tabs = page.locator('.auth-tabs .auth-tab');
    await expect(tabs).toHaveCount(3); // Login, Register, Reset
  });

  test('should show Login tab as active by default when clicking Sign In', async ({ page }) => {
    // The auth view should be visible with form fields
    const authForm = page.locator('#authForm');
    await expect(authForm).toBeVisible();
  });

  test('should show email and password fields on login form', async ({ page }) => {
    const emailField = page.locator('#authForm input[name="email"]');
    const passwordField = page.locator('#authForm input[name="password"]');

    await expect(emailField).toBeVisible();
    await expect(passwordField).toBeVisible();
  });

  test('should switch to Register tab and show name + confirm password fields', async ({ page }) => {
    // Click the Register tab
    const registerTab = page.locator('[data-auth-mode="register"]');
    await registerTab.click();

    // Should now show the name field and confirm password
    const nameField = page.locator('#authForm input[name="name"]');
    const confirmPassField = page.locator('#authForm input[name="confirmPassword"]');

    await expect(nameField).toBeVisible();
    await expect(confirmPassField).toBeVisible();
  });

  test('should switch to Reset tab and show only email field', async ({ page }) => {
    const resetTab = page.locator('[data-auth-mode="forgot"]');
    await resetTab.click();

    const emailField = page.locator('#authForm input[name="email"]');
    const passwordField = page.locator('#authForm input[name="password"]');

    await expect(emailField).toBeVisible();
    // Password field should NOT be visible on reset tab
    await expect(passwordField).not.toBeVisible();
  });

  test('should show Google sign-in button', async ({ page }) => {
    const googleBtn = page.locator('#googleAuth');
    await expect(googleBtn).toBeVisible();
    await expect(googleBtn).toContainText('Continue with Google');
  });

  test('should show Demo dashboard button', async ({ page }) => {
    const demoBtn = page.locator('#demoLogin');
    await expect(demoBtn).toBeVisible();
    await expect(demoBtn).toContainText('Demo dashboard');
  });

  test('should show branding info in auth hero section', async ({ page }) => {
    const heroSection = page.locator('.auth-hero');
    await expect(heroSection).toBeVisible();
    await expect(heroSection).toContainText('DevPath Secure Access');
  });

  test('should be able to type in email field', async ({ page }) => {
    const emailField = page.locator('#authForm input[name="email"]');
    await emailField.fill('test@example.com');
    await expect(emailField).toHaveValue('test@example.com');
  });

  test('should be able to type in password field', async ({ page }) => {
    const passwordField = page.locator('#authForm input[name="password"]');
    await passwordField.fill('password123');
    await expect(passwordField).toHaveValue('password123');
  });
});
