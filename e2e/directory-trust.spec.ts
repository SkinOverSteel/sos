import { expect, test } from "@playwright/test";

test("the directory shows points, ties, funding and regulator records", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/directory");
  const main = page.locator("main");
  await expect(main).toContainText("No provider here pays us");
  await expect(main).toContainText("It is not a review of the criteria");
  await expect(page.locator("#defy-medical .sos-entry__score")).toContainText("10 of 13 · tied");
  await expect(page.locator("#marek-health .sos-entry__rank")).toHaveText("01");
  const record = page.locator("#empower-pharmacy").getByText("Regulator record").locator("..");
  await expect(record.getByRole("link")).toHaveCount(3);
  await expect(page.getByText("Regulator record")).toHaveCount(1);
  await expect(main.getByRole("link", { name: "search Near me" })).toHaveAttribute("href", "/near-me");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test("the record follows a provider into the comparison and its printout", async ({ page }) => {
  await page.goto("/directory/compare?a=empower-pharmacy&b=cost-plus-drugs");
  await expect(page.getByText("Regulator record · Empower Pharmacy")).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".quote-print")).toContainText("FDA warning letter, 2026-09-18");
});

test("Near Me says listings are unreviewed before the first one", async ({ page }) => {
  await page.route("**/zips/296.json", (route) => route.fulfill({ json: { "29621": [34.52, -82.64, "Anderson", "SC"] } }));
  await page.route("**/pois/*.json", (route) => route.fulfill({ json: [] }));
  for (const path of ["/near-me#zip=29621", "/trt/tx/dallas"]) {
    await page.goto(path);
    const notice = page.getByText("Listed, not reviewed.");
    await expect(notice).toHaveCount(1);
    const first = page.locator(path.startsWith("/near") ? ".care-results" : ".sos-entries").first();
    await expect(first).toBeVisible();
    expect((await notice.boundingBox())!.y).toBeLessThan((await first.boundingBox())!.y);
  }
  await page.goto("/near-me#zip=29621");
  await page.reload();
  await page.getByRole("link", { name: /See pharmacies we score/ }).click();
  await expect(page).toHaveURL(/\/directory#pharmacy$/);
});
