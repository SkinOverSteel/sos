import { expect, test } from "@playwright/test";

test("pinning holds a quote steady while current prices change", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/tools/treatment-cost");
  await page.locator("#tab").fill("2.50");
  await page.getByRole("button", { name: "Estimate the year" }).click();
  await page.getByRole("button", { name: "Pin estimate" }).click();
  await page.locator("#tab").fill("1");
  const comparison = page.getByRole("region", { name: "Compare annual estimates" });
  await expect(comparison).toContainText("$144.00 less per year");
  await comparison.locator("summary").press("Enter");
  await expect(comparison).toContainText("$2.50/tab");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.getByRole("button", { name: "Clear comparison" }).click();
  await expect(comparison).toContainText("Pin estimate");
  await page.getByRole("button", { name: "Pin estimate" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Estimate the year" }).click();
  await expect(comparison).toContainText("Pin estimate");
});

test("discounts cannot create negative costs and bundled costs flag overlap", async ({ page }) => {
  await page.goto("/tools/treatment-cost");
  await page.getByRole("button", { name: "Testosterone therapy", exact: true }).click();
  await page.getByRole("button", { name: "Estimate the year" }).click();
  await page.locator("#compDiscount").fill("125");
  await expect(page.locator("#compDiscount:invalid")).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Save to Prep Packet" })).toBeHidden();
  await page.getByRole("button", { name: "Clinic bundle", exact: true }).click();
  await expect(page.locator(".cost-caution")).toBeVisible();
  await page.locator("#labCost").fill("0");
  await page.locator("#consultCost").fill("0");
  await expect(page.locator(".cost-caution")).toBeHidden();
});

test("quote question follows the largest current charge and handles a zero total", async ({ page }) => {
  await page.goto("/tools/treatment-cost");
  await page.locator("#labCost").fill("0");
  await page.locator("#consultCost").fill("0");
  await page.locator("#tab").fill("2");
  await page.getByRole("button", { name: "Estimate the year" }).click();
  const question = page.getByTestId("quote-question");
  await expect(question).toContainText("Medication · 100%");
  await page.getByRole("button", { name: "Pin estimate" }).click();
  await page.locator("#tab").fill("0");
  await expect(question).toContainText("add up to zero");
  await page.locator("#labCost").fill("50");
  await expect(question).toContainText("Labs · 100%");
  await expect(question).toContainText("collection fees");
});
