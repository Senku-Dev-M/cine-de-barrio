import { defineConfig, devices } from "@playwright/test";
import { testDatabaseUrl } from "./tests/fixtures/postgres";

const baseURL = "http://127.0.0.1:3100";

export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  use: {
    ...devices["Desktop Chrome"],
    baseURL,
    trace: "retain-on-failure",
  },
  webServer: {
    env: { DATABASE_URL: testDatabaseUrl("DATABASE_URL") },
    command: "npm run start -- --hostname 127.0.0.1 --port 3100",
    url: baseURL,
    reuseExistingServer: false,
    timeout: 90_000,
  },
});
