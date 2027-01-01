// Playwright configuration for `npm run verify`, which checks the production build.

import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  testMatch: 'production-build.spec.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  outputDir: 'verify-results/traces',

  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'verify-results/report' }],
  ],

  use: {
    baseURL: 'http://localhost:4193/daylog/',
    // Shorter than the test timeout, so a failure names the step that stuck.
    actionTimeout: 10_000,
    locale: 'en-NZ',
    timezoneId: 'Pacific/Auckland',
    trace: 'retain-on-failure',
  },

  projects: [
    {
      name: 'production-build',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  // Never reuses a server, which could be serving an older build. Not the
  // default preview port, so a preview left open does not block the run.
  webServer: {
    command: 'npm run build && npm run preview -- --port 4193 --strictPort',
    url: 'http://localhost:4193/daylog/',
    reuseExistingServer: false,
    stdout: 'pipe',
  },
})
