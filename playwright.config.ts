import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

/**
 * E2E tests of the demo flow (#38). The app is built and started in demo
 * mode with the test-only sign-in (PRD AC-47); the AUTH_SECRET below is a
 * throwaway value for this local server only, not a real secret.
 */
export default defineConfig({
  testDir: "tests/e2e",
  testMatch: "**/*.spec.ts",
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
    env: {
      APP_MODE: "demo",
      E2E_TEST_LOGIN: "1",
      AUTH_SECRET: "e2e-only-not-a-secret",
      AUTH_TRUST_HOST: "true",
    },
  },
});
