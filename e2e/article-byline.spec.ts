import { existsSync, readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";

const slugs = readdirSync("src/app/learn", { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && existsSync(`src/app/learn/${entry.name}/page.tsx`))
  .map((entry) => entry.name)
  .sort();

test("every Learn article renders the byline and the grade explainer", async ({ page }) => {
  test.setTimeout(180_000);
  expect(slugs.length).toBeGreaterThanOrEqual(49);

  for (const slug of slugs) {
    const path = `/learn/${slug}`;
    const response = await page.goto(path);
    expect(response?.ok(), path).toBe(true);
    const byline = page.locator(".journal-byline");
    await expect(byline.locator('a[href="/authors/editorial-desk"]'), path).toHaveText(
      "Skin Over Steel editorial desk",
    );
    await expect(byline.locator(".journal-byline__dates").first(), path).toContainText(
      "By Skin Over Steel editorial desk",
    );
    const explainer = byline.locator("details.grade-context");
    await expect(explainer.locator("summary"), path).toHaveText(/^(Established|Emerging|Anecdote|High risk)$/i);
    await expect(explainer.locator("p").first(), path).not.toHaveText("");
  }
});
