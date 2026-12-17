import { expect, test } from "@playwright/test";

test("the editorial desk page lists articles and those links resolve", async ({ page }) => {
  await page.goto("/authors/editorial-desk");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Skin Over Steel editorial desk");
  await expect(page.getByText("No clinician")).toHaveCount(0);
  const links = page.locator('main a[href^="/learn/"]');
  expect(await links.count()).toBeGreaterThanOrEqual(1);
  const href = await links.first().getAttribute("href");
  expect(href).toBeTruthy();
  const response = await page.goto(href!);
  expect(response?.ok()).toBe(true);
  await expect(page.locator(".journal-byline a[href='/authors/editorial-desk']")).toHaveText(
    "Skin Over Steel editorial desk",
  );
});
