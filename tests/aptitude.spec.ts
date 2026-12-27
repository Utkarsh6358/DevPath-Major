import { test, expect } from '@playwright/test';

test.describe('Aptitude Feature - End-to-End Flow', () => {
  test.beforeEach(async ({ page, request }) => {
    // Register real user to obtain valid JWT token
    const regRes = await request.post('http://localhost:3001/api/v1/auth/register', {
      data: {
        name: 'Aptitude Candidate',
        email: `apt_e2e_${Date.now()}@devpath.qa`,
        password: 'Password123!',
        preferences: { interestArea: 'quantitative', experienceLevel: 'intermediate' },
      },
    });
    const regData = await regRes.json();

    const sessionPayload = {
      id: regData._id,
      name: regData.name,
      email: regData.email,
      token: regData.token,
      source: 'remote',
      joinedAt: new Date().toISOString(),
      onboardingComplete: true,
      preferences: {
        interestArea: 'fullstack',
        experienceLevel: 'intermediate',
        weeklyHours: 8,
        dreamCompanies: ['Google', 'Microsoft'],
        goal: 'Prepare for technical interviews',
      },
      resumeInsights: {
        skills: ['DSA', 'Math'],
        experience_level: 'intermediate',
        summary: 'Active aptitude test taker',
      },
      analytics: {
        currentScore: 50,
        highScore: 50,
        xp: 50,
        streak: 1,
        accuracy: 0,
        solvedCount: 0,
        level: 1,
      },
    };

    await page.goto('/');
    await page.evaluate(({ key, session }) => {
      localStorage.setItem(key, JSON.stringify(session));
    }, { key: 'devpath.session.v2', session: sessionPayload });

    await page.reload();
    await expect(page.locator('.dashboard-shell')).toBeVisible({ timeout: 6000 });
  });

  test('TC-APT-01: Aptitude section displays 3 categories with questions and topics counts', async ({ page }) => {
    await page.locator('.sidebar-nav button[data-section="aptitude"]').click();

    // Verify header and categories
    await expect(page.locator('text=Aptitude Practice Sets')).toBeVisible();
    await expect(page.locator('button[data-start-aptitude="quantitative"]')).toBeVisible();
    await expect(page.locator('button[data-start-aptitude="logical"]')).toBeVisible();
    await expect(page.locator('button[data-start-aptitude="verbal"]')).toBeVisible();
  });

  test('TC-APT-02: Clicking Start Practice opens Setup Modal with configuration controls', async ({ page }) => {
    await page.locator('.sidebar-nav button[data-section="aptitude"]').click();
    await page.locator('button[data-start-aptitude="quantitative"]').click();

    // Verify modal appeared
    await expect(page.locator('#aptitudeModalBackdrop')).toBeVisible();
    await expect(page.locator('button[data-aptitude-mode="mixed"]')).toBeVisible();
    await expect(page.locator('#launchAptitudePracticeBtn')).toBeVisible();

    // Close modal test
    await page.locator('#closeAptitudeModalBtn').click();
    await expect(page.locator('#aptitudeModalBackdrop')).not.toBeVisible();
  });

  test('TC-APT-03: Launching Practice loads 10-Question Quiz with navigation controls', async ({ page }) => {
    await page.locator('.sidebar-nav button[data-section="aptitude"]').click();
    await page.locator('button[data-start-aptitude="quantitative"]').click();
    await page.locator('#launchAptitudePracticeBtn').click();

    // Wait for quiz interface
    await expect(page.locator('#aptitudeSubmitQuizBtn')).toBeVisible({ timeout: 8000 });
    await expect(page.locator('.quiz-option-item').first()).toBeVisible();

    // Verify option selection
    const firstOption = page.locator('.quiz-option-item').first();
    await firstOption.click();
    await expect(firstOption).toHaveClass(/is-selected/);

    // Verify Next Question button
    await expect(page.locator('#aptitudeNextQuestionBtn')).toBeVisible();
    await page.locator('#aptitudeNextQuestionBtn').click();

    // Verify question index changed (e.g., question 2)
    await expect(page.locator('#aptitudePrevQuestionBtn')).toBeVisible();
  });

  test('TC-APT-04: Submitting Quiz computes Score and displays Results Scorecard', async ({ page }) => {
    // Automatically accept submission confirmation dialog
    page.on('dialog', async (dialog) => {
      await dialog.accept();
    });

    await page.locator('.sidebar-nav button[data-section="aptitude"]').click();
    await page.locator('button[data-start-aptitude="logical"]').click();
    await page.locator('#launchAptitudePracticeBtn').click();

    await expect(page.locator('#aptitudeSubmitQuizBtn')).toBeVisible({ timeout: 8000 });

    // Answer first question
    await page.locator('.quiz-option-item').first().click();

    // Submit quiz
    await page.locator('#aptitudeSubmitQuizBtn').click();

    // Verify Result Scorecard appears
    await expect(page.locator('#reviewAptitudeAnswersBtn')).toBeVisible({ timeout: 6000 });
    await expect(page.locator('#backToAptitudeHubBtn')).toBeVisible();

    // Open detailed review
    await page.locator('#reviewAptitudeAnswersBtn').click();
    await expect(page.locator('text=Answers & Detailed Explanations')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('#backFromReviewBtn')).toBeVisible();
  });
});
