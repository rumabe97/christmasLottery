import { defineConfig, devices } from '@playwright/test';

// End to end against a production build (`pnpm build` first): what a person gets, not the dev
// server. The Chrome already on the machine — and on GitHub's runners — so nothing is downloaded.
export default defineConfig({
  testDir: './e2e',
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://localhost:3000', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'phone', use: { ...devices['Pixel 7'], channel: 'chrome' } }
  ],
  // One worker: both projects share the feed stub, and a test selects the state it needs.
  workers: 1,
  webServer: [
    {
      // The results feed, replaced by a stub that serves recorded draws (e2e/feed-stub.mjs).
      command: 'node e2e/feed-stub.mjs',
      url: 'http://127.0.0.1:4999/__state',
      reuseExistingServer: !process.env.CI,
      timeout: 15_000
    },
    {
      command: 'pnpm start',
      url: 'http://localhost:3000/api/health',
      env: { DRAW_FEED_URL: 'http://127.0.0.1:4999/' },
      reuseExistingServer: !process.env.CI,
      timeout: 60_000
    }
  ]
});
