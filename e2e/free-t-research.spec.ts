import { expect, test } from "@playwright/test";

test("research examples stay hypothetical, private and editable", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/tools/free-testosterone?scenario=high-shbg-low-free-t");
  await expect(page.locator("#totalT")).toHaveValue("520");
  const packet = () => page.evaluate(() => localStorage.getItem("sos_clinician_packet_v1"));
  const writes: string[] = [];
  page.on("request", r => { if (r.method() !== "GET") writes.push(r.url()); });
  await page.getByRole("button", { name: "Research · Beta" }).click();
  await page.getByText("2000 ng/dL", { exact: true }).click();
  const result = page.locator(".sos-readout");
  await expect(result).toContainText("Above the study interval");
  await expect(result).toContainText("Unclassified");
  await expect(result).toContainText("pmol/L");
  await expect(page.locator(".sos-clinician")).toHaveCount(0);
  await page.locator("#totalT").fill("531");
  await expect(result).toContainText("Within the study interval");
  await page.getByText("View model result").click();
  expect(await packet()).toBeNull();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.getByRole("button", { name: "My labs" }).click();
  await expect(page.locator("#totalT")).toHaveValue("");
  await expect(result).toHaveCount(0);
  expect(writes).toEqual([]);
});

test("comparison requires confirmation and stays on the clinician sheet only for matching units", async ({ page }) => {
  await page.goto("/tools/free-testosterone?scenario=high-shbg-low-free-t");
  await page.locator("summary").filter({ hasText: "Free T reference" }).click();
  await page.getByLabel("Lower limit").fill("5");
  await page.getByLabel("Upper limit").fill("10");
  const comparison = page.locator(".ft-comparison");
  await expect(comparison).toContainText("Unclassified");
  await page.getByLabel("My interval").check();
  await expect(comparison).toContainText("Within entered range");
  await expect(page.locator(".sos-clinician-print")).toContainText("Within entered range");
  await page.getByLabel("Free T units").selectOption("pmol/L");
  await expect(page.getByLabel("Lower limit")).toHaveValue("");
  await expect(comparison).toContainText("Unclassified");
});
