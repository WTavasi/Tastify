import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'frontend/tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  use: {
    baseURL: 'http://localhost:3210',
    channel: 'chrome',
    // Macs float scrollbars over the page. Give them width, as Windows and Linux do.
    launchOptions: { args: ['--disable-features=OverlayScrollbar'] },
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1360, height: 850 } } },
    { name: 'phone', use: { ...devices['Pixel 7'], channel: 'chrome' } },
  ],
  webServer: {
    command: 'node backend/src/index.js',
    url: 'http://localhost:3210',
    env: { PORT: '3210' },
    reuseExistingServer: false,
  },
});
