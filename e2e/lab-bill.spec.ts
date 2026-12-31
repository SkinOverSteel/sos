import { test, expect } from "@playwright/test";

for (const width of [320,1440]) {
  test(`compare a lab order and print unanswered questions at ${width}px`, async ({page}) => {
    await page.setViewportSize({width,height:820});
    await page.goto("/healthcare-navigation");
    await page.getByRole("link",{name:"The Lab Bill Nobody Explained"}).click();
    await expect(page).toHaveURL(/\/lab-bill$/);
    const start = page.url();
    const estimates = page.locator(".lab-estimates");
    const cards = page.locator(".lab-bill fieldset");
    const match = page.getByLabel(/I checked that every quote/);
    await expect(page.getByRole("button",{name:"Print checklist"})).toBeVisible();
    await page.emulateMedia({media:"print"});
    await expect(page.locator(".lab-questions li")).toHaveCount(4);
    await expect(page.locator(".lab-notes")).toBeVisible();
    await expect(estimates).toBeHidden();
    await page.emulateMedia({media:"screen"});
    await page.getByRole("button",{name:"Add a third quote"}).click();
    await expect(cards).toHaveCount(3);
    await expect(cards.last().getByLabel("Payment")).toHaveValue("Direct pay");
    const prices = [["80.01","10","5.99","30","0"],["100","0","0","0","0"],["90","20","0","0",""]];
    for (const [i,card] of (await cards.all()).entries()) {
      for (const [j,field] of (await card.getByRole("textbox").all()).entries())
        await field.fill(prices[i][j]);
    }
    await expect(match).toBeDisabled();
    await expect(estimates).toContainText("Unconfirmed");
    await cards.last().getByRole("checkbox",{name:/Consultation/}).check();
    await match.check();
    await expect(estimates).toContainText("Quote A costs $26.00 more than quote B.");
    await expect(estimates.locator(".lab-pair")).toHaveCount(3);
    await cards.last().getByRole("checkbox",{name:/Collection/}).check();
    await expect(match).not.toBeChecked();
    await match.check();
    await expect(estimates).toContainText("Quote B costs $10.00 more than quote C.");
    expect(page.url()).toBe(start);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.emulateMedia({media:"print"});
    await expect(cards.first()).toBeHidden();
    await expect(estimates).toBeVisible();
    await expect(estimates).toContainText("$90.00");
    await page.emulateMedia({media:"screen"});
    await cards.first().getByRole("textbox").first().fill("-1");
    await expect(match).toBeDisabled();
    await expect(estimates.locator(".lab-pair")).toHaveCount(0);
    await page.getByRole("button",{name:"Clear all quotes"}).click();
    await expect(estimates).toBeHidden();
    await expect(cards).toHaveCount(2);
    await cards.first().getByRole("textbox").first().fill("55");
    await page.reload();
    await expect(estimates).toBeHidden();
  });
}
