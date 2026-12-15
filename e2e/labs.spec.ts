import { test, expect } from "@playwright/test";

/**
 * The lab articles and the free-testosterone calculator hand off to the
 * panel comparison page.
 */
const PAGES = [
  "/learn/read-your-labs",
  "/learn/testosterone-therapy",
  "/learn/trt-high-hematocrit",
  "/learn/ed-workup",
  "/tools/free-testosterone",
];

for (const path of PAGES) {
  test(`${path} links to Hormone Panel`, async ({ page }) => {
    await page.goto(path);
    const link = page.locator("aside.sos-callout a[href='https://hormonepanel.com/compare']");
    await expect(link).toBeVisible();
  });
}

test("the directory hands off blood panels", async ({ page }) => {
  await page.goto("/directory");
  await expect(page.locator("main a[href='https://hormonepanel.com']")).toBeVisible();
  await expect(page.locator("section#lab")).toHaveCount(0);
});

test("/labs lists the three checklists, each line with a source", async ({ page }) => {
  await page.goto("/labs");
  for (const id of ["baseline", "on-therapy", "ed-workup"]) {
    const items = page.locator(`section#${id} .sos-labs__item`);
    expect(await items.count()).toBeGreaterThan(3);
    for (const item of await items.all()) await expect(item.locator(".sos-labs__src a")).toBeVisible();
  }
  // Literacy only: the page carries no dose targets.
  await expect(page.locator("main")).not.toContainText(/ng\/dL|mg\b/);
});

test("the test-cost article links to panel comparisons and fits a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/learn/testosterone-test-cost");
  await expect(page.locator("main a[href='https://hormonepanel.com/compare']")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
