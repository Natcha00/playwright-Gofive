import { defineConfig, devices } from '@playwright/test';

const baseURL = 'https://portal.uat.gofive.co.th';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on',
    locale: 'th-TH',
    actionTimeout: 15_000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      grepInvert: /@live/,
    },
    {
      name: 'live-e2e',
      use: { ...devices['Desktop Chrome'] },
      grep: /@live/,
    },
  ],
});
