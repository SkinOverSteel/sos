import { expect, test } from "@playwright/test";
import { topics, topicPath } from "../src/lib/topics";

test("each guide connects visit preparation to an available resource", async ({ page }) => {
  for (const topic of topics) {
    await page.goto(topicPath(topic));
    const box = page.locator(".topic-prep");
    await expect(box.getByRole("heading")).toHaveText(topic.preparation[0]);
    await box.getByRole("link").click();
    await expect(page).toHaveURL(topic.preparation[2]);
    if (page.url().includes("#")) await expect(page.locator("#baseline")).toHaveCount(1);
  }
});

test("the SHIM search snippet describes the printable result", async ({ page }) => {
  await page.goto("/tools/erectile-function-score");
  await expect(page).toHaveTitle(/SHIM score \(IIEF-5\)/);
  await expect(page.locator("meta[name=description]")).toHaveAttribute("content", /score or save a PDF/);
  for (const group of await page.locator(".shim-options").all()) await group.locator("label").nth(2).click();
  await page.getByRole("button", {name:"Read my score"}).click();
  await expect(page.getByRole("button", {name:"Print / save as PDF"})).toBeVisible();
  await expect(page.getByText(/Choose Save as PDF/)).toBeVisible();
});
