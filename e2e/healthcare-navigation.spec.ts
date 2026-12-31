import { expect, test } from "@playwright/test";

for (const width of [320, 1440]) {
  test(`read and print the three calls at ${width}px`, async ({ page }) => {
    await page.setViewportSize({width, height: 820});
    await page.goto("/directory");
    await page.getByRole("link", {name:"The Healthcare Navigation Playbook"}).click();
    await expect(page).toHaveURL(/\/healthcare-navigation$/);
    const guide = page.locator(".care-playbook");
    await expect(guide.locator("blockquote")).toHaveCount(3);
    await expect(guide).toContainText("The difference is $280");
    await expect(guide.locator("aside a")).toHaveCount(5);
    await expect(guide.getByRole("link", {name:/Compare providers/})).toHaveAttribute("href", "/directory");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const print = guide.getByRole("button", {name:"Print call sheet"});
    await expect(print).toBeVisible();
    await page.emulateMedia({media:"print"});
    await expect(print).toBeHidden();
    await expect(guide.locator(".call-line")).toHaveCount(3);
    for (const line of await guide.locator(".call-line").all()) await expect(line).toBeVisible();
  });
}

test("the playbook opens separately without passing quote data", async ({ page }) => {
  await page.goto("/directory/compare?a=defy-medical&b=marek-health");
  const price = page.getByLabel("Monthly cost (USD)").first();
  await price.fill("117.25");
  const popup = page.waitForEvent("popup");
  await page.getByRole("link", {name:"The Healthcare Navigation Playbook"}).click();
  const guide = await popup;
  await expect(guide).toHaveURL(/\/healthcare-navigation$/);
  await guide.close();
  await expect(price).toHaveValue("117.25");
});
