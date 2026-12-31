import { expect, test } from "@playwright/test";

for (const width of [320,1440]) {
  test(`prescription comparison, print and clearing at ${width}px`, async ({page}) => {
    await page.setViewportSize({width,height:820});
    await page.goto("/healthcare-navigation");
    await page.getByRole("link",{name:"The Prescription Price Gap"}).click();
    await expect(page).toHaveURL(/\/prescription-price-gap$/);
    const start = page.url();
    const annual = page.getByLabel("Annual units to compare");
    await annual.fill("360");
    const confirm = page.getByLabel(/I confirmed the same/);
    const results = page.locator(".rx-results");
    const cards = page.locator(".rx-entries fieldset");
    await expect(cards).toHaveCount(2);
    for (const [i,card] of (await cards.all()).entries()) {
      await card.getByLabel("Units per fill").fill(i ? "90":"30");
      await card.getByLabel(/Your price/).fill(i ? "30":"15");
      await card.getByLabel(/Delivery/).fill(i ? "6":"0");
      await card.getByLabel(/Monthly subscription/).fill(i ? "2":"0");
      await expect(confirm).toBeDisabled();
      await card.getByLabel(/Other fees/).fill(i ? "12":"0");
    }
    await confirm.check();
    await expect(results).toContainText("costs the same as");
    await expect(results).toContainText("Medication costs $60.00 more. Fees cost $60.00 less.");
    await page.getByRole("button",{name:"Add a third quote"}).click();
    await expect(results).toBeHidden();
    const third = cards.nth(2);
    for (const [i,input] of (await third.getByRole("textbox").all()).entries())
      await input.fill(["100","40","0","0","0"][i]);
    await confirm.check();
    await expect(results).toContainText("40 beyond the target");
    await expect(results).toContainText("$20.00 more than Quote C");
    expect(page.url()).toBe(start);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.emulateMedia({media:"print"});
    await expect(annual).toBeHidden();
    await expect(results.locator(".rx-receipt")).toHaveCount(3);
    await expect(results).toBeVisible();
    await page.emulateMedia({media:"screen"});
    await third.getByLabel(/Delivery/).fill("-5");
    await expect(confirm).toBeDisabled();
    await expect(results).toBeHidden();
    await page.getByRole("button",{name:"Clear all quotes"}).click();
    await expect(annual).toHaveValue("");
    await expect(cards).toHaveCount(2);
    await annual.fill("365");
    await page.reload();
    await expect(annual).toHaveValue("");
  });
}
