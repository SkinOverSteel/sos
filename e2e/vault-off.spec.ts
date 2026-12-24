import { expect, test } from "@playwright/test";

// The dark launch: with VAULT_ENABLED unset nothing answers, whatever a
// visitor's cookies say. e2e-vault/ covers the same routes with the flag on.
const SURFACES = [
  "/vault", "/vault/sign-in", "/vault/sign-in/confirm?token=x&email=x", "/vault/welcome", "/vault/account",
  "/vault/account/export", "/vault/import", "/vault/protocols/00000000-0000-4000-8000-000000000000/pdf",
  "/api/auth/session", "/api/auth/csrf", "/api/auth/callback/resend?token=x&email=x",
  "/api/discourse/sso", "/api/stripe/webhook", "/api/account",
];

test("every Vault surface is a 404 with the flag off", async ({ request }) => {
  for (const path of SURFACES) {
    const res = await request.get(path, { headers: { cookie: "authjs.session-token=forged" }, maxRedirects: 0 });
    expect(res.status(), path).toBe(404);
    expect(res.headers()["set-cookie"], path).toBeUndefined();
    expect(await res.text(), path).not.toMatch(/sign in|magic link|handle/i);
  }
  expect((await request.post("/api/auth/signin/resend", { form: { email: "a@example.test" } })).status()).toBe(404);
  expect((await request.delete("/api/account")).status()).toBe(404);
  expect((await request.post("/api/stripe/webhook")).status()).toBe(404);
});

test("the Log with entries in it offers no account", async ({ page }) => {
  await page.goto("/log");
  await expect(page.locator("main")).not.toContainText(/vault|sign in/i);
});
