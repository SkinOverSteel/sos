import { test, expect, type Page } from "@playwright/test";

async function checkVisitLinks(page: Page) {
  const prep = page.getByRole("complementary", { name: "Prepare for a visit" });
  for (const [name, path] of [["Appointment sheet", "/tools/appointment-sheet"], ["Clinician Prep Packet", "/prep-packet"]]) {
    const link = prep.getByRole("link", { name });
    await expect(link).toHaveAttribute("href", path);
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    await expect(link).toHaveAttribute("target", "_blank");
  }
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width);
}

for (const width of [320, 1440]) {
  test(`ZIP validation, listing shortcuts and private visit links at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    await page.route("**/zips/296.json", route => route.fulfill({ json: { "29621": [34.52, -82.64, "Anderson", "SC"] } }));
    await page.route("**/pois/SC.json", route => route.fulfill({ json: [{
      id: "test1", n: "TEST OFFICE", a: "", c: "Anderson", st: "SC", z: "29621", k: "glp1",
      lat: 34.52, lon: -82.64, cf: 0.8, s: "npi", t: [], h: "", m: null, pr: {low: 1, high: 4, n: 2},
    }] }));
    await page.goto("/near-me");
    const zip = page.getByLabel("US ZIP code");
    await zip.fill("296211");
    await zip.press("Enter");
    await expect(zip).toHaveAttribute("aria-invalid", "true");
    await expect(page).toHaveURL("/near-me");
    await zip.fill("29621");
    await zip.press("Enter");
    const jumps = page.getByRole("navigation", { name: "Listings by category" });
    await expect(jumps.getByRole("button")).toHaveCount(4);
    await jumps.getByRole("button", { name: /GLP-1 prescribers.*1 shown/ }).press("Enter");
    await expect(page.locator("#near-glp1")).toBeFocused();
    await expect(page).toHaveURL("/near-me#zip=29621");
    await checkVisitLinks(page);
    await page.getByRole("button", { name: "Clear search" }).click();
    await expect(jumps).toHaveCount(0);
    await expect(zip).toBeFocused();
  });

  test(`directory and quotes keep visit links separate at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    await page.goto("/directory");
    await checkVisitLinks(page);
    const choices = page.locator(".compare-box input");
    await choices.first().check();
    await choices.nth(1).check();
    const compare = page.getByRole("link", { name: "Compare 2" });
    await expect.poll(() => compare.evaluate(el =>
      el.getBoundingClientRect().bottom <= document.querySelector(".safety-bar")!.getBoundingClientRect().top
    )).toBe(true);
    await compare.click();
    const monthly = page.locator(".quote").first().getByLabel("Monthly cost (USD)");
    await monthly.fill("125");
    await checkVisitLinks(page);
    const opened = page.waitForEvent("popup");
    await page.getByRole("link", { name: "Appointment sheet", exact: true }).click();
    const sheet = await opened;
    await expect(sheet).toHaveURL("/tools/appointment-sheet");
    expect(await sheet.evaluate(() => document.referrer)).toBe("");
    await sheet.close();
    await expect(monthly).toHaveValue("125");
  });
}
