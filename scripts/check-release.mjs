// Production smoke test. Only read public pages. All form state is disposable.
import { checkHealth } from "./production-health.mjs";
import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";

const local = process.env.LOCAL_SMOKE === "1";
const origin = local ? "http://localhost:3112" : "https://skinoversteel.com";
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
  await expect.poll(async () => {
    try {
      const res = await page.goto(origin + "/api/health", {timeout:10000});
      if (res?.url() !== origin + "/api/health") return "Unexpected health redirect";
      const result = await checkHealth(res, sha, local);
      if (result.startsWith("Monitor blocked")) console.warn(result);
      return result;
    } catch (error) {
      return error.message?.match(/net::[A-Z_]+/)?.[0] ?? error.name;
    }
  }, { timeout: 100000, intervals: [5000], message: "Check production service and commit" }).toBe("ready");

  const visit = async path => {
    const res = await page.goto(origin + path);
    assert.equal(page.url(), origin + path, "Unexpected redirect on " + path);
    if (res?.status() === 403) throw new Error(path + " · " + await checkHealth(res));
    assert.equal(res?.status(), 200, path);
    await expect(page.locator("main h1").first()).toBeVisible();
  };
  const press = name => page.getByRole("button", {name,exact:true}).click();
  await visit("/");
  await expect(page.locator(".search-launch")).toHaveAttribute("aria-keyshortcuts","/");
  await page.keyboard.press("/");
  const input = page.getByRole("combobox");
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
  await expect(page.locator(".search-launch")).toHaveAttribute("aria-keyshortcuts","/");
  const question = page.getByLabel(prompt, {exact:true});
  await expect(question).toBeVisible();
  await expect(question).not.toBeChecked();
  await question.check();
  await expect(page.locator(".sos-clinician-print")).toContainText(prompt);
  await visit("/glp1/sc/anderson");
  await expect(page.locator("main .sos-entries .sos-entry__name").first()).toBeVisible();
  await visit("/support");
  console.log("Passed health, search, lab handoff, Log, cost comparison, guide questions, appointment sheet, city listings and support checks.");
} finally {
  await browser.close();
}
