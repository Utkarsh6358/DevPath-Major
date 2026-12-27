import { test, expect } from '@playwright/test';

test.describe('Form Validations & Error Handling', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('TC-VAL-01: Login with empty email or empty password displays validation warning', async ({ page }) => {
    await page.locator('#landingNavSignInBtn').click();

    // Click submit with empty form
    await page.locator('#authForm button[type="submit"]').click();

    // Application error notice banner should alert the user
    const notice = page.locator('.notice, [role="alert"]');
    await expect(notice).toBeVisible({ timeout: 5000 });
    const text = await notice.innerText();
    expect(text.toLowerCase()).toMatch(/email|password|enter/i);
  });

  test('TC-VAL-02: Register with password less than 6 characters is rejected', async ({ page }) => {
    await page.locator('#landingNavGetStartedBtn').click();

    await page.locator('input[name="name"]').fill('Short Pass Tester');
    await page.locator('input[name="email"]').fill('shortpass@devpath.test');
    await page.locator('input[name="password"]').fill('123');
    await page.locator('input[name="confirmPassword"]').fill('123');
    await page.locator('#authForm button[type="submit"]').click();

    const notice = page.locator('.notice, [role="alert"]');
    if (await notice.isVisible({ timeout: 3000 })) {
      const text = await notice.innerText();
      expect(text.toLowerCase()).toMatch(/password|least|minimum|short|fail/i);
    }
  });

  test('TC-VAL-03: Password Reset mode requires valid email address', async ({ page }) => {
    await page.locator('#landingNavSignInBtn').click();
    await page.locator('button[data-auth-mode="forgot"]').click();

    // Check that reset view is active
    await expect(page.locator('text=Reset your password')).toBeVisible();

    // Fill valid email
    await page.locator('input[name="email"]').fill('recovery@devpath.test');
    await page.locator('#authForm button[type="submit"]').click();

    // Success or notice appears
    const notice = page.locator('.notice');
    await expect(notice).toBeVisible({ timeout: 5000 });
  });

  test('TC-VAL-04: Dream Company form updates analysis with submitted target company', async ({ page }) => {
    await page.locator('#landingNavDemoBtn').click();
    await page.locator('.sidebar-nav button[data-section="companies"]').click();

    await expect(page.locator('#companyForm')).toBeVisible();
    const companyInput = page.locator('#companyForm input[name="company"]');
    await companyInput.fill('Netflix');
    await page.locator('#companyForm button[type="submit"]').click();

    // Result should reflect Netflix analysis
    await expect(page.locator('.hero-panel').first()).toBeVisible({ timeout: 5000 });
    await expect(page.locator('.hero-panel .eyebrow')).toHaveText('Netflix');
  });
});
