import { resolve } from "node:path";
import { defineConfig, devices } from "@playwright/test";

/**
 * The Vault switched on, against a real Postgres and the production driver.
 * The unit tests use PGlite, whose driver accepts values postgres.js rejects,
 * so only this suite proves a member can sign in.
 *
 * Needs `npm run build` and VAULT_TEST_DATABASE_URL: a local, disposable
 * database with the migrations applied. No email leaves the machine.
 */
const PORT = 3113;
const url = process.env.VAULT_TEST_DATABASE_URL ?? "";
if (!/@(localhost|127\.0\.0\.1)[:/]/.test(url)) {
  throw new Error("Set VAULT_TEST_DATABASE_URL to a disposable local Postgres; this suite writes to it.");
}
const mailLog = (process.env.MAIL_LOG ??= resolve("test-results/vault-mail.log"));
const serverLog = (process.env.SERVER_LOG ??= resolve("test-results/vault-server.log"));

export default defineConfig({
  testDir: "./e2e-vault",
  outputDir: "test-results/vault",
  forbidOnly: !!process.env.CI,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "off", // traces would hold sign-in links
    launchOptions: process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : undefined,
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `mkdir -p test-results && : > "${mailLog}" && exec node --import ./e2e-vault/capture-mail.mjs node_modules/next/dist/bin/next start -p ${PORT} > "${serverLog}" 2>&1`,
    url: `http://localhost:${PORT}/api/health`,
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      VAULT_ENABLED: "true",
      VAULT_BILLING_ENABLED: "",
      DATABASE_URL: url,
      AUTH_SECRET: "test-only-secret-never-used-outside-this-suite",
      RESEND_API_KEY: "test",
      EMAIL_FROM: "Test <signin@example.test>",
      MAIL_LOG: mailLog,
    },
  },
});
