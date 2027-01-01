// Playwright configuration for end-to-end tests.

import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',

  // Needs the production build: playwright.verify.config.ts runs it.
  testIgnore: 'production-build.spec.ts',

  // Sequential within a file (journey steps read top-to-bottom), parallel across files.
  fullyParallel: false,

  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,

  reporter: [
    ['list'],
    [
      'monocart-reporter',
      {
        name: 'Daylog Coverage Report',
        outputFile: 'coverage/index.html',
        coverage: {
          reports: ['v8', 'console-details'],
          entryFilter: ({ url }: { url: string }) =>
            /^\/src\/.*\.ts$/.test(new URL(url).pathname),
          // Vite's source maps hold only a file name, so take the folder from
          // the URL the module was served at.
          sourcePath: (filePath: string, info: { distFile?: string }) =>
            info.distFile?.replace(/^[^/]+\//, '') ?? filePath,
        },
      },
    ],
  ],

  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],

  webServer: {
    command: 'npm run dev -- --port 5173',
    port: 5173,
    reuseExistingServer: !process.env.CI,
  },
})
