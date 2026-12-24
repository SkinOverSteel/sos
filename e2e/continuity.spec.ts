import { test, expect } from "@playwright/test";

test("a saved estimate is reviewed and explicitly copied without replacing the baseline", async ({ page }) => {
  await page.goto("/tools/free-testosterone");
  await page.locator("#totalT").fill("512");
  await page.locator("#shbg").fill("30");
  await page.getByRole("button", { name: "Calculate free T" }).click();
  await page.getByRole("link", { name: "Review for a Log baseline" }).click();
  await expect(page).toHaveURL(/\/log$/);
  const review = page.locator(".log-review");
  await review.locator("summary").click();
  await expect(review).toContainText("512 ng/dL");
  expect(await page.evaluate(() => localStorage.getItem("sos.log.v1"))).toBeNull();
  await page.getByRole("button", { name: "Start a log" }).click();
  const notes = page.getByLabel("Notes").first();
  await notes.fill("Keep this note");
  await review.locator("summary").click();
  await page.getByRole("button", { name: "Copy lab estimate" }).click();
  await expect(notes).toHaveValue(/Keep this note\nCalculated .*512 ng\/dL.*assumed/);
  await expect(review).toContainText("Already in baseline notes");
  await page.reload();
  await expect(notes).toHaveValue(/512 ng\/dL/);
});

test("SHIM stays private until review and a saved score cannot overwrite an entry", async ({ page }) => {
  await page.goto("/tools/erectile-function-score");
  for (const group of await page.locator(".shim-options").all()) await group.locator("label").nth(2).click();
  await page.getByRole("button", { name: "Read my score" }).click();
  await page.getByRole("link", { name: "Review for a Log baseline" }).click();
  const review = page.locator(".log-review");
  await expect(review).not.toContainText("15/25");
  await review.locator("summary").click();
  await page.getByRole("button", { name: "Start with SHIM score" }).click();
  await expect(page.getByLabel("SHIM score (5–25)")).toHaveValue("15");
  await review.locator("summary").click();
  await expect(review).toContainText("already has a score");
  await expect(page.locator(".log-guide")).toContainText("What to expect at an evaluation");
});

test("returning to a Log shows the two latest ratings by date and a weekly return date", async ({ page }) => {
  // Check-ins can't be dated ahead of today.
  await page.clock.setFixedTime("2026-12-30T12:00:00");
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/log");
  await page.getByRole("button", { name: "Start a log" }).click();
  await page.getByLabel("Category").selectOption("lifestyle");
  for (const [date, score] of [["2026-12-28", "4"], ["2026-12-21", "3"]]) {
    await page.getByLabel("Date", { exact: true }).nth(1).fill(date);
    for (const name of ["Hard enough for penetration", "Confidence"]) {
      await page.getByRole("group", { name }).getByRole("button", { name: score, exact: true }).click();
    }
    await page.getByRole("button", { name: "Add check-in" }).click();
  }
  await page.reload();
  const guide = page.getByRole("region", { name: "Log progress" });
  await expect(guide).toContainText("Jan 4, 2027");
  await expect(guide.locator("tbody tr").first().locator("td")).toHaveText(["3", "4"]);
  await expect(guide.getByRole("link").last()).toHaveAttribute("href", "/learn/training-for-erections");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.getByLabel("Close this log").selectOption("unchanged");
  await expect(guide).not.toContainText("Next weekly");
  await expect(guide).toContainText("Review your summary");
});
