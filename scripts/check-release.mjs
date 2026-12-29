// Production smoke test. Only read public pages. All form state is disposable.
import { checkHealth, isChallenge } from "./production-health.mjs";
import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";

const local = process.env.LOCAL_SMOKE === "1";
// "deployment" is Vercel's own production address, which skips the Cloudflare edge.
const ORIGINS = {
  local: "http://localhost:3112",
  public: "https://skinoversteel.com",
  deployment: "https://skinoversteelcom.vercel.app",
};
const target = local ? "local" : process.env.CHECK_TARGET || "public";
const origin = ORIGINS[target];
assert(origin, "Unknown CHECK_TARGET " + target);
// Cloudflare challenges GitHub's shared runners. Only that exact answer may be
// reported as a warning; every other failure still fails the check.
const allowChallenge = target === "public" && process.env.ALLOW_CHALLENGE === "1";
const sha = process.env.EXPECTED_SHA?.slice(0,7);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 375, height: 812 }, serviceWorkers: "block" });
  await page.route("**/*", route => {
    const request = route.request();
    const url = new URL(request.url());
    return request.method() === "GET" && url.origin === origin && !url.pathname.startsWith("/_vercel/")
      ? route.continue() : route.abort();
  });
  // Use the same browser and request restrictions for the entire check.
  // Keep the last failure visible in CI without logging response bodies.
  let challenge = "";
  await expect.poll(async () => {
    try {
      const res = await page.goto(origin + "/api/health", {timeout:10000});
      if (res?.url() !== origin + "/api/health") return "Unexpected health redirect";
      const result = await checkHealth(res, sha, local);
      if (allowChallenge && isChallenge(result)) {
        challenge = result;
        return "ready";
      }
      if (result.startsWith("Monitor blocked")) console.warn(result);
      return result;
    } catch (error) {
      return error.message?.match(/net::[A-Z_]+/)?.[0] ?? error.name;
    }
  }, { timeout: 100000, intervals: [5000], message: "Check production service and commit" }).toBe("ready");
  const stopUnverified = async result => {
    console.log("::warning title=Public domain not verified::" + result);
    await browser.close();
    process.exit(0);
  };
  if (challenge) await stopUnverified(challenge);

  const visit = async path => {
    const res = await page.goto(origin + path);
    assert.equal(page.url(), origin + path, "Unexpected redirect on " + path);
    if (res?.status() === 403) {
      const result = await checkHealth(res);
      if (allowChallenge && isChallenge(result)) await stopUnverified(path + " · " + result);
      throw new Error(path + " · " + result);
    }
    assert.equal(res?.status(), 200, path);
    await expect(page.locator("main h1").first()).toBeVisible();
  };
  const press = name => page.getByRole("button", {name,exact:true}).click();
  await visit("/");
  await expect(page.locator(".safety-bar a")).toHaveAttribute("href", "/support");
  await page.getByRole("link", { name: /Open the library/ }).click();
  await expect(page).toHaveURL(origin + "/learn");
  await expect(page.locator(".search-launch")).toHaveAttribute("aria-keyshortcuts","/");
  await page.keyboard.press("/");
  const input = page.getByRole("combobox", { name: "Search the library" });
  await input.fill("sildenafil");
  await expect(page.getByRole("option").first()).toHaveAttribute("href","/reputation-vs-label/viagra");
  await input.fill("free testosterone calculator");
  await expect(page.getByRole("option").first()).toHaveAttribute("href","/tools/free-testosterone");
  await input.press("Enter");
  await page.locator("#totalT").fill("520");
  await page.locator("#shbg").fill("38");
  await press("Calculate free T");
  await press("Pin result");
  await expect(page.locator(".estimate-change")).toBeVisible();
  await visit("/log");
  await page.locator(".log-review summary").click();
  await press("Start with lab estimate");
  await expect(page.locator(".log-dashboard")).toBeVisible();
  await visit("/tools/treatment-cost");
  await page.fill("#tab","10");
  await press("Estimate the year");
  await press("Pin estimate");
  await page.fill("#tab","9");
  await expect(page.locator(".estimate-change")).toContainText("$96.00 less");
  await visit("/guides/trt-costs");
  const prompt = await page.locator("article.topic ul li").first().innerText();
  await page.getByRole("link", {name:"Choose these questions"}).click();
  await expect(page.locator(".safety-bar a")).toBeVisible();
  const question = page.getByLabel(prompt, {exact:true});
  await expect(question).toBeVisible();
  await expect(question).not.toBeChecked();
  await question.check();
  await expect(page.locator(".sos-clinician-print")).toContainText(prompt);
  await visit("/glp1/sc/anderson");
  await expect(page.locator("main .sos-entries .sos-entry__name").first()).toBeVisible();
  await visit("/support");
  console.log("Checked " + origin + ". Passed health, search, lab handoff, Log, cost comparison, guide questions, appointment sheet, city listings and support checks.");
} finally {
  await browser.close();
}
