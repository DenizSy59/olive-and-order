import { defineConfig } from "@playwright/test";
import { testUrl } from "./tests/test-db";

const port = 3100;

export default defineConfig({
  testDir: "e2e",
  workers: 1,
  globalSetup: "./e2e/global-setup.ts",
  use: {
    baseURL: `http://localhost:${port}`,
    // locally: the installed Google Chrome; in CI: Playwright's own Chromium
    channel: process.env.CI ? undefined : "chrome",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: `npm run build && npm run start -- -p ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: { DATABASE_URL: testUrl },
  },
});
