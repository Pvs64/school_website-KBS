import fs from 'node:fs';
import { defineConfig } from '@playwright/test';

const localChromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const hasLocalChrome = !process.env.CI && fs.existsSync(localChromePath);

export default defineConfig({
  testDir: './e2e',
  timeout: 30000,
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL: process.env.E2E_BASE_URL || 'http://127.0.0.1:4173',
    headless: true,
    trace: 'on-first-retry',
    ...(hasLocalChrome ? { launchOptions: { executablePath: localChromePath } } : {}),
  },
  webServer: {
    command: 'npm run preview -- --port 4173 --host 127.0.0.1',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 30000,
  },
});
