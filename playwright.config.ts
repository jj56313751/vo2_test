import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:10086',
    headless: true,
    viewport: { width: 390, height: 844 },
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      command: 'npm run mock',
      url: 'http://127.0.0.1:3000/api/v1/users',
      reuseExistingServer: true,
      timeout: 30_000,
    },
    {
      command: 'npm run dev:h5',
      url: 'http://127.0.0.1:10086',
      reuseExistingServer: true,
      timeout: 120_000,
    },
  ],
})
