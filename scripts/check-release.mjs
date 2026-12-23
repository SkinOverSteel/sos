// Production smoke test. Only read public pages. All form state is disposable.
import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";

const origin = process.env.LOCAL_SMOKE === "1" ? "http://localhost:3112" : "https://skinoversteel.com";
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
      if (!res?.ok()) return "HTTP " + (res?.status() ?? "no response");
      const health = await res.json().catch(() => null);
      if (!health) return "Health response was not JSON";
      if (health.status !== "ok" || health.service !== "skinoversteel") return "Unexpected service or status";
      if (sha && health.commit !== sha) {
        const actual = /^[a-f0-9]{7}$/.test(health.commit) ? health.commit : "unknown";
        return "Expected " + sha + ", serving " + actual;
      }
      return "ready";
    } catch (error) {
      return error.message?.match(/net::[A-Z_]+/)?.[0] ?? error.name;
    }
  }, { timeout: 100000, intervals: [5000], message: "Check production service and commit" }).toBe("ready");

  const visit = async path => {
    const res = await page.goto(origin + path);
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
  await visit("/support");
  console.log("Passed health, search, lab handoff, Log, cost comparison, guide questions, appointment sheet and support checks.");
} finally {
  await browser.close();
}
