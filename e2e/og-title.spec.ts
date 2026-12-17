import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const articles = [...readFileSync("src/lib/articles.ts", "utf8").matchAll(/slug:\s*"([^"]+)"[\s\S]*?title:\s*"([^"]+)"/g)]
  .map((match) => ({ slug: match[1], title: match[2] }));

test("each Learn article emits its own og:title", async ({ page }) => {
  test.setTimeout(180_000);
  expect(articles.length).toBeGreaterThanOrEqual(49);
  const seen = new Set<string>();

  for (const article of articles) {
    await page.goto(`/learn/${article.slug}`);
    const og = page.locator('meta[property="og:title"]');
    await expect(og, article.slug).toHaveAttribute("content", article.title);
    seen.add(article.title);
  }

  expect(seen.size).toBe(articles.length);
});
