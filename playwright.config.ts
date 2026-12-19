import { defineConfig, devices } from '@playwright/test';

/**
 * Target the live site by default. Point BASE_URL at a local server or a
 * preview deploy to test a change before it reaches GitHub Pages:
 *   BASE_URL=http://localhost:8080 npx playwright test
 */
const BASE_URL = process.env.BASE_URL ?? 'https://iamitgawari.github.io';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 30_000,
  expect: {
    timeout: 7_000,
    toHaveScreenshot: { maxDiffPixelRatio: 0.02, animations: 'disabled' },
  },
  // Write a visual baseline the first time a snapshot is missing; compare after that.
  updateSnapshots: 'missing',
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['json', { outputFile: 'reports/results.json' }],
  ],
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    // Browser-free checks: HTTP status, headers, metadata and link health.
    { name: 'http-checks', testDir: './tests/http' },
    // Real-browser checks on desktop and a mobile viewport.
    { name: 'desktop-chrome', testDir: './tests/ui', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile-chrome', testDir: './tests/ui', use: { ...devices['Pixel 7'] }, grepInvert: /@desktop-only/ },
  ],
});
