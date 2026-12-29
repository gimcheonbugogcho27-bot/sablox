import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  timeout: 45000,
  workers: 2,
  webServer: { command: 'node server.js', url: 'http://localhost:3000/healthz', env: { PORT: '3000' }, reuseExistingServer: true },
  use: { channel: process.env.PW_CHANNEL || undefined, serviceWorkers: 'block', locale: 'ko-KR' }
});
