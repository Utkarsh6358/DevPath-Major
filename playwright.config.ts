import { defineConfig, devices } from '@playwright/test';

/**
 * DevPath E2E Test Configuration
 * ─────────────────────────────────
 * Frontend: Vite dev server on http://localhost:5173
 * Backend:  Express API on http://localhost:3001
 *
 * Make sure both servers are running before executing tests:
 *   cd frontend && npm run dev
 *   cd backend  && npm run dev
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',

  /* Global timeout per test */
  timeout: 30_000,
  expect: { timeout: 5_000 },

  use: {
    /* DevPath frontend dev server */
    baseURL: 'http://localhost:5173',

    /* Capture trace & screenshot on failure for easier debugging */
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },

    // Uncomment to also test on Firefox / WebKit:
    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },
    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'] },
    // },
  ],
});
