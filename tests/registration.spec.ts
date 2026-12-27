import { test, expect } from '@playwright/test';

test.describe('Authentication - Registration Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('TC-REG-01: Landing page "Get Started" opens registration form with name, email, password, confirmPassword', async ({ page }) => {
    await page.locator('#landingNavGetStartedBtn').click();

    await expect(page.locator('#authForm')).toBeVisible();
    await expect(page.locator('input[name="name"]')).toBeVisible();
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
    await expect(page.locator('input[name="confirmPassword"]')).toBeVisible();
  });

  test('TC-REG-02: Password mismatch displays error validation message', async ({ page }) => {
    await page.locator('#landingNavGetStartedBtn').click();

    await page.locator('input[name="name"]').fill('Test Student');
    await page.locator('input[name="email"]').fill('mismatch@devpath.test');
    await page.locator('input[name="password"]').fill('Password123!');
    await page.locator('input[name="confirmPassword"]').fill('PasswordMismatch999!');
    await page.locator('#authForm button[type="submit"]').click();

    const notice = page.locator('.notice, [role="alert"]');
    await expect(notice).toBeVisible({ timeout: 5000 });
    const text = await notice.innerText();
    expect(text).toContain('Passwords do not match');
  });

  test('TC-REG-03: Register with valid details creates new user account and moves to Onboarding', async ({ page }) => {
    await page.locator('#landingNavGetStartedBtn').click();

    const uniqueEmail = `test_pilot_${Date.now()}@devpath.io`;
    await page.locator('input[name="name"]').fill('DevPath Pilot');
    await page.locator('input[name="email"]').fill(uniqueEmail);
    await page.locator('input[name="password"]').fill('ValidPassword123!');
    await page.locator('input[name="confirmPassword"]').fill('ValidPassword123!');
    await page.locator('#authForm button[type="submit"]').click();

    // After registration, user advances to onboarding or dashboard
    await expect(page.locator('#onboardingForm, #signOutButton')).toBeVisible({ timeout: 10000 });
  });

  test('TC-REG-04: Onboarding flow completes preference selection and unlocks dashboard', async ({ page }) => {
    await page.locator('#landingNavGetStartedBtn').click();

    const uniqueEmail = `onboard_user_${Date.now()}@devpath.io`;
    await page.locator('input[name="name"]').fill('Alex Rivera');
    await page.locator('input[name="email"]').fill(uniqueEmail);
    await page.locator('input[name="password"]').fill('AlexSecret123!');
    await page.locator('input[name="confirmPassword"]').fill('AlexSecret123!');
    await page.locator('#authForm button[type="submit"]').click();

    // Check if onboarding form appears
    const onboardingForm = page.locator('#onboardingForm');
    if (await onboardingForm.isVisible({ timeout: 7000 })) {
      // Select interest area (e.g. backend or fullstack)
      const radio = page.locator('input[name="interestArea"][value="backend"]');
      if (await radio.isVisible()) {
        await radio.check();
      }
      // Submit onboarding
      await page.locator('#onboardingForm button[type="submit"]').click();
    }

    // Now dashboard should be visible
    await expect(page.locator('#signOutButton')).toBeVisible({ timeout: 8000 });
    await expect(page.locator('text=Skill Score')).toBeVisible();
  });
});
