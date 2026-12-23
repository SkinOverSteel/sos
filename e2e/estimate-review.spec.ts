import { test, expect } from "@playwright/test";

test("pinning a lab estimate keeps the first result local and the report current", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/tools/free-testosterone");
  await page.locator("#totalT").fill("520");
  await page.locator("#shbg").fill("38");
  await page.getByRole("button", { name: "Calculate free T" }).click();
  await page.getByRole("button", { name: "Pin result" }).click();
  const row = page.getByRole("region", { name: "Compare testosterone estimates" }).locator("tbody tr").first();
  const pinned = await row.locator("td").first().innerText();
  await page.getByRole("button", { name: "Edit inputs" }).click();
  await expect(page.locator("#totalT")).toBeFocused();
  await page.locator("#totalT").fill("400");
  await expect(row.locator("td").first()).toHaveText(pinned);
  await expect(row.locator("td").last()).not.toHaveText(pinned);
  await expect(page.locator(".sos-clinician-print")).toContainText("400 ng/dL");
  await expect(page.locator(".sos-clinician-print")).toContainText("assumed albumin");
  const badge = page.locator(".calc-report-evidence .evidence-badge");
  await expect(badge).toBeVisible();
  expect(await badge.evaluate(el => el.clientHeight)).toBeLessThan(45);
  await expect(page.getByText(/Live preview/)).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.sos_clinician_packet_v1).labSnapshot.totalT)).toBe(520);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.getByRole("button", { name: "Clear comparison" }).click();
  await expect(row).toHaveCount(0);
});

test("cost comparison explains the difference and carries the main question to print", async ({ page }) => {
  await page.goto("/tools/treatment-cost");
  await page.locator("#tab").fill("10");
  await page.getByRole("button", { name: "Estimate the year" }).click();
  await page.getByRole("button", { name: "Pin estimate" }).click();
  await page.locator("#tab").fill("9");
  await expect(page.locator(".estimate-change")).toContainText("Medication · $96.00 less");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".sos-clinician-print")).toContainText("Largest annual cost · Medication");
  await expect(page.locator(".estimate-change")).toBeHidden();
});
