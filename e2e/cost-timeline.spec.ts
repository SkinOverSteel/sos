import { expect, test } from "@playwright/test";

for (const width of [320, 1440]) {
  test(`projected costs reconcile on screen and paper at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height:820});
    await page.goto("/directory/compare?a=defy-medical&b=marek-health");
    const cards = page.locator(".quote");
    await expect(cards).toHaveCount(2);
    const timeline = page.locator(".cost-timeline.no-print");
    await expect(timeline).toBeHidden();
    for (const index of [0,1]) {
      const card = cards.nth(index);
      await card.getByLabel("Monthly cost (USD)").fill(index ? "110" : "100");
      await card.getByLabel("One-time fees (USD)").fill(index ? "0" : "120");
    }
    await expect(timeline).toContainText("Partial projection");
    await expect(timeline.locator("tbody tr").nth(2).locator("td")).toHaveText(["Unconfirmed","Unconfirmed"]);
    for (const card of await cards.all()) await card.getByLabel(/Yearly extras/).fill("0");
    await expect(timeline).not.toContainText("Partial projection");
    await expect(timeline).toContainText("tie in month 12. Defy Medical first costs less in month 13.");
    const amounts = timeline.locator("li b");
    await expect(amounts).toHaveText(["$1,320.00","$1,320.00"]);
    await timeline.getByRole("slider").press("ArrowRight");
    await expect(amounts).toHaveText(["$1,420.00","$1,430.00"]);
    await timeline.getByRole("button",{name:"Show month 36"}).click();
    await expect(amounts).toHaveText(["$3,720.00","$3,960.00"]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.emulateMedia({media:"print"});
    await expect(timeline).toBeHidden();
    const sheet = page.locator(".quote-print .cost-timeline");
    await expect(sheet).toBeVisible();
    await expect(sheet).toContainText("month 13");
    await expect(sheet.locator("tbody tr").last().locator("td")).toHaveText(["$3,720.00","$3,960.00"]);
    await page.emulateMedia({media:"screen"});
    await cards.first().getByLabel("Monthly cost (USD)").fill("invalid");
    await expect(timeline).toBeHidden();
  });
}
