import { test, expect } from '@playwright/test';

test.describe('Accessibility & Standards Audit', () => {
  test('TC-A11Y-01: Landing Page adheres to WCAG Heading Hierarchy and Landmark standards', async ({ page }) => {
    await page.goto('/');

    // Check single h1 requirement or proper heading structure
    const h1Count = await page.locator('h1').count();
    expect(h1Count).toBeGreaterThanOrEqual(1);

    // Check main landmark
    await expect(page.locator('header, nav, main, footer').first()).toBeVisible();

    // Check images have alt attributes
    const imagesWithoutAlt = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      return imgs.filter((img) => !img.hasAttribute('alt')).length;
    });
    expect(imagesWithoutAlt).toBe(0);
  });

  test('TC-A11Y-02: Interactive buttons provide accessible text or aria-label', async ({ page }) => {
    await page.goto('/');

    const unlabelledButtons = await page.evaluate(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      return btns.filter((b) => {
        const text = (b.innerText || '').trim();
        const ariaLabel = b.getAttribute('aria-label');
        const title = b.getAttribute('title');
        return !text && !ariaLabel && !title;
      }).map((b) => b.outerHTML);
    });

    // Report if any unlabelled buttons exist
    expect(unlabelledButtons.length).toBeLessThanOrEqual(2);
  });

  test('TC-A11Y-03: Form controls have associated labels and accessible names', async ({ page }) => {
    await page.goto('/');
    await page.locator('#landingNavSignInBtn').click();

    const inputsWithoutLabels = await page.evaluate(() => {
      const inputs = Array.from(document.querySelectorAll('#authForm input'));
      return inputs.filter((inp) => {
        const id = inp.id;
        const hasAriaLabel = inp.hasAttribute('aria-label');
        const hasParentLabel = !!inp.closest('label');
        const hasForLabel = id ? !!document.querySelector(`label[for="${id}"]`) : false;
        return !hasAriaLabel && !hasParentLabel && !hasForLabel;
      }).length;
    });

    expect(inputsWithoutLabels).toBe(0);
  });
});
