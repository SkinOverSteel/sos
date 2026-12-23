import { test, expect } from "@playwright/test";

/** The appointment sheet: a form, a printout, and nothing stored or sent. */
test("fills the sheet, builds the printout, and keeps nothing", async ({ page }) => {
  const external: string[] = [];
  page.on("request", (r) => {
    const u = new URL(r.url());
    if (u.hostname !== "localhost" && !/fonts\.(googleapis|gstatic)\.com/.test(u.hostname)) external.push(r.url());
  });
  await page.goto("/tools/appointment-sheet");
  const print = page.getByRole("button", { name: "Print / save as PDF" });
  await expect(print).toBeDisabled();

  await page.getByLabel("In your words").fill("Fine alone, fails with a partner.");
  await page.getByLabel("How it started").selectOption("Gradual");
  await page.getByLabel(/SHIM/).fill("14");
  await page.getByLabel("Medications, supplements, anything else").fill("tadalafil, as prescribed");
  await page.getByLabel("Lipid panel").check();
  await page.getByLabel(/working diagnosis/).check();
  await page.getByLabel("Your own, one per line").fill("Is this related to my blood pressure?");
  await expect(print).toBeEnabled();

  const out = page.locator(".sos-clinician-print");
  await expect(out).toContainText("Appointment sheet");
  await expect(out).toContainText("Fine alone, fails with a partner.");
  await expect(out).toContainText("Gradual onset");
  await expect(out).toContainText("14 of 25");
  await expect(out).toContainText("Lipid panel");
  await expect(out).toContainText("Is this related to my blood pressure?");
  // No grades on this sheet, so no grade key.
  await expect(out.locator(".sos-letterhead__legend")).toHaveCount(0);

  // Nothing persisted, nothing sent.
  const stored = await page.evaluate(() => window.localStorage.length + window.sessionStorage.length);
  expect(stored).toBe(0);
  await page.reload();
  await expect(page.getByLabel("In your words")).toHaveValue("");
  expect(external).toEqual([]);
});

/**
 * Print leaves only the clinician summary in the flow. Hiding the tool UI
 * with visibility alone kept its height and printed blank trailing pages.
 */
test("print media drops the tool UI and keeps the summary", async ({ page }) => {
  await page.goto("/tools/appointment-sheet");
  await page.getByLabel("In your words").fill("x");
  // A short viewport, so <main> is sized by its content, not stretched to fill.
  await page.setViewportSize({ width: 1000, height: 200 });
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".sos-clinician-print")).toBeVisible();
  await expect(page.getByLabel("In your words")).toBeHidden();
  const { doc, summary } = await page.evaluate(() => ({
    doc: document.querySelector("main")!.getBoundingClientRect().height,
    summary: document.querySelector(".sos-clinician-print")!.getBoundingClientRect().height,
  }));
  // Nothing else contributes height.
  expect(doc - summary).toBeLessThan(40);
});

test("each guide opens its two optional prompts and only selected questions print", async ({page}) => {
  await page.setViewportSize({width:320,height:720});
  await page.goto("/learn");
  const paths = await page.locator("#topics a").evaluateAll(list => list.map(a => a.getAttribute("href")!));
  expect(paths).toHaveLength(5);
  for (const path of paths) {
    await page.goto(path);
    const prompts = await page.locator("article.topic ul li").allTextContents();
    expect(prompts).toHaveLength(2);
    await page.getByRole("link",{name:"Choose these questions"}).click();
    const first = page.getByLabel(prompts[0], {exact:true});
    await expect(first).toBeInViewport();
    await expect(first).not.toBeChecked();
    await expect(page.getByRole("button",{name:"Print / save as PDF"})).toBeDisabled();
    await first.check();
    const sheet = page.locator(".sos-clinician-print");
    await expect(sheet).toContainText(prompts[0]);
    await expect(sheet).not.toContainText(prompts[1]);
    await page.getByLabel("Your own, one per line").fill(prompts[0]);
    await expect(sheet.locator("li")).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
  }
});

for (const [zone, date] of [["America/Los_Angeles", "Mar 8, 2030"], ["Asia/Tokyo", "Mar 9, 2030"]]) {
  test(`guide questions stay open with the visitor's date in ${zone}`, async ({browser, baseURL}) => {
    const context = await browser.newContext({baseURL, timezoneId:zone});
    try {
      const page = await context.newPage();
      await page.clock.setFixedTime(new Date("2030-03-09T03:30:00Z"));
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.goto("/tools/appointment-sheet#questions-trt-costs");
      await expect(page.locator(".sos-letterhead__sub")).toContainText(date);
      const choice = page.locator("#questions-trt-costs input").first();
      await expect(choice).toBeInViewport();
      await choice.check();
      await expect(page.locator(".sos-clinician-print")).toContainText("fertility goals");
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}
