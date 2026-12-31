import { expect, test } from "@playwright/test";

for (const width of [320,1440]) {
  test(`read a sample claim and reconcile a receipt at ${width}px`, async ({page}) => {
    await page.setViewportSize({width,height:820});
    await page.goto("/healthcare-navigation");
    await page.getByRole("link",{name:"The Second Bill"}).click();
    await expect(page).toHaveURL(/\/second-bill$/);
    const start = page.url();
    const guide = page.locator(".second-bill");
    await expect(guide.locator("details")).toHaveCount(4);
    await guide.locator("summary").last().click();
    await expect(guide.getByText(/The plan assigns you/)).toBeVisible();
    const fields = guide.getByRole("textbox");
    const check = guide.getByRole("checkbox");
    const result = guide.getByRole("status");
    await fields.nth(0).fill("40");
    await fields.nth(1).fill("15");
    await expect(check).toBeDisabled();
    await fields.nth(2).fill("40");
    await check.check();
    await expect(result).toContainText("$15.00 higher");
    expect(page.url()).toBe(start);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.emulateMedia({media:"print"});
    await expect(guide.locator("details").first()).toBeHidden();
    await expect(guide.locator(".bill-paper").nth(1)).toBeVisible();
    await expect(guide.locator(".bill-paper").nth(1)).toContainText("$15.00");
    await expect(result).toContainText("$25.00");
    await expect(guide.getByText("Who to call")).toBeVisible();
    await page.emulateMedia({media:"screen"});
    await fields.nth(2).fill("25");
    await expect(check).not.toBeChecked();
    await check.check();
    await expect(result).toContainText("figures match");
    await fields.nth(1).fill("45");
    await check.check();
    await expect(result).toContainText("exceed the EOB share by $5.00");
    await fields.nth(1).fill("-1");
    await expect(check).toBeDisabled();
    await guide.getByRole("button",{name:"Clear amounts"}).click();
    for (const field of await fields.all()) await expect(field).toHaveValue("");
    await fields.first().fill("40");
    await page.reload();
    await expect(fields.first()).toHaveValue("");
  });
}
