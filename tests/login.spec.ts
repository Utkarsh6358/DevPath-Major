import { test, expect } from '@playwright/test';

test.describe('Authentication - Login Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Start fresh with cleared storage
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('TC-AUTH-01: Landing page displays Sign In button and navigates to Login view', async ({ page }) => {
    await expect(page.locator('#landingNavSignInBtn')).toBeVisible();
    await page.locator('#landingNavSignInBtn').click();

    // Verify auth form is visible
    await expect(page.locator('#authForm')).toBeVisible();
    await expect(page.locator('button[data-auth-mode="login"]')).toBeVisible();
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
  });

  test('TC-AUTH-02: Login fails with invalid credentials and shows error message', async ({ page }) => {
    await page.locator('#landingNavSignInBtn').click();
    await page.locator('input[name="email"]').fill('nonexistent_user@devpath.test');
    await page.locator('input[name="password"]').fill('WrongPassword123!');
    await page.locator('#authForm button[type="submit"]').click();

    // Verify notice/error message appears
    const notice = page.locator('.notice, [role="alert"]');
    await expect(notice).toBeVisible({ timeout: 5000 });
    const text = await notice.innerText();
    expect(text.toLowerCase()).toMatch(/invalid|fail|error|not found/i);
  });

  test('TC-AUTH-03: Login with Demo Mode immediately unlocks dashboard', async ({ page }) => {
    // Test instant demo mode from landing navbar
    await page.locator('#landingNavDemoBtn').click();

    // Dashboard overview should render
    await expect(page.locator('#signOutButton')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('text=Skill Score')).toBeVisible();
    await expect(page.locator('text=DevPath Level')).toBeVisible();
  });

  test('TC-AUTH-04: User Session persists on page reload', async ({ page }) => {
    await page.locator('#landingNavDemoBtn').click();
    await expect(page.locator('#signOutButton')).toBeVisible();

    // Reload the page
    await page.reload();

    // Dashboard should remain loaded without re-authenticating
    await expect(page.locator('#signOutButton')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('text=Skill Score')).toBeVisible();
  });

  test('TC-AUTH-05: Sign Out clears session and returns to Landing page', async ({ page }) => {
    await page.locator('#landingNavDemoBtn').click();
    await expect(page.locator('#signOutButton')).toBeVisible();

    await page.locator('#signOutButton').click();

    // Verify redirected back to landing view
    await expect(page.locator('#landingNavSignInBtn')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('#landingNavGetStartedBtn')).toBeVisible();
  });
});
