import { expect, test } from "@playwright/test";

for (const width of [320,1440]) {
  test(`check primary care and cancellation terms at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height:820});
    await page.goto("/directory/compare?a=defy-medical&b=marek-health");
    const start = page.url();
    const cards = page.locator(".quote");
    await expect(cards).toHaveCount(2);
    await page.getByText("Compare a primary care estimate").click();
    const estimate = page.getByLabel(/Primary care · first year/);
    await estimate.fill("980");
    const match = page.getByLabel(/I checked that all quotes/);
    await expect(match).toBeDisabled();
    for (const card of await cards.all()) {
      await card.getByLabel("Monthly cost (USD)").fill("100");
      await card.getByLabel("One-time fees (USD)").fill("25");
      await card.getByLabel(/Yearly extras/).fill("120");
    }
    await match.check();
    const baseline = page.locator(".care-baseline.no-print");
    await expect(baseline).toContainText("$365.00 less than Defy Medical");
    const first = cards.first();
    await first.getByText("What if I leave?").click();
    await expect(first).toContainText("Does this renew automatically");
    const terms = first.getByLabel("Renewal terms");
    await terms.selectOption("monthly");
    await first.getByLabel(/Minimum paid term/).fill("6");
    await first.getByLabel(/Notice \(full/).fill("1");
    await first.getByLabel(/Flat fee/).fill("15.50");
    await expect(first).toContainText("$345.50 extra · $700.50 total");
    await expect(first).not.toContainText("Is there an exit fee");
    await expect(match).toBeChecked();
    expect(page.url()).toBe(start);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.emulateMedia({media:"print"});
    const sheet = page.locator(".quote-print");
    await expect(sheet).toBeVisible();
    await expect(sheet).toContainText("$700.50 total");
    await expect(sheet).toContainText("$365.00 less than Defy Medical");
    await page.emulateMedia({media:"screen"});
    await terms.selectOption("other");
    await expect(first).not.toContainText("$700.50 total");
    await first.getByLabel("Monthly cost (USD)").fill("90");
    await expect(match).not.toBeChecked();
    await page.getByRole("button",{name:"Clear all quotes"}).click();
    await expect(estimate).toHaveValue("");
    await expect(terms).toHaveValue("");
  });
}

test("a pharmacy quote cannot stand in for a year of primary care", async ({page}) => {
  await page.goto("/directory/compare?a=defy-medical&b=empower-pharmacy");
  await expect(page.locator(".quote")).toHaveCount(2);
  await expect(page.locator(".care-baseline")).toHaveCount(0);
});
