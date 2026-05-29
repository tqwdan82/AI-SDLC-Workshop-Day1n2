import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  fullyParallel: false,
  retries: 0,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    timezoneId: 'Asia/Singapore'
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    }
  ],
  webServer: [
    {
      command: 'npm run dev --prefix ../todo-app',
      url: 'http://localhost:3001/api/health',
      timeout: 120000,
      reuseExistingServer: true
    },
    {
      command: 'npm run dev',
      url: 'http://localhost:3000/login',
      timeout: 120000,
      reuseExistingServer: true
    }
  ]
});
