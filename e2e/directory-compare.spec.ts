import { test, expect } from "@playwright/test";
import { TRUST_CRITERIA } from "../src/lib/providers";

test("comparison caps selections, keeps criteria and pins providers on phones", async ({page}) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/directory");
  const choices = page.locator(".compare-box input");
  for (let i=0; i<3; i++) await choices.nth(i).check();
  await expect(choices.nth(3)).toBeDisabled();
  await choices.first().uncheck();
  await expect(choices.nth(3)).toBeEnabled();
  await choices.first().check();
  await page.getByRole("link", { name: "Compare 3" }).click();
  await expect(page.locator(".matrix thead th")).toHaveCount(4);
  await expect(page.locator(".matrix tbody tr")).toHaveCount(TRUST_CRITERIA.length + 1);
  for (const {label,weight} of TRUST_CRITERIA) {
    await expect(page.locator(".matrix th").filter({hasText:label})).toContainText("Weight "+weight);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(".matrix tbody tr")).toHaveCount(3);
  const pinned = page.locator(".matrix tbody th").first();
  const before = await pinned.boundingBox();
  const scroll = await page.locator(".matrix").evaluate(node => {
    node.scrollLeft = node.scrollWidth;
    return node.scrollLeft;
  });
  expect(scroll).toBeGreaterThan(0);
  expect((await pinned.boundingBox())?.x).toBe(before?.x);
  await expect(page.getByRole("columnheader", { name: "Link checked" })).toBeInViewport();
});
