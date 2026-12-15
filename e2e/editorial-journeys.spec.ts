import { test, expect } from "@playwright/test";

test("a reader can reach visit preparation without completing a score", async ({ page }) => {
  await page.goto("/learn/erectile-function-signal");
  await page.getByRole("link", { name: "what an ED evaluation involves" }).click();
  await expect(page).toHaveURL(/\/learn\/ed-workup$/);
  await expect(page.locator('main a[href="/prep-packet"]').first()).toBeVisible();
  await page.getByRole("link", { name: "appointment sheet", exact: true }).first().click();
  await expect(page).toHaveURL(/\/tools\/appointment-sheet$/);
});

test("social previews point to the page being shared", async ({ page }) => {
  for (const path of ["/disclosure", "/authors/editorial-desk", "/prep-packet"]) {
    await page.goto(path);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", "https://skinoversteel.com" + path);
  }
});
