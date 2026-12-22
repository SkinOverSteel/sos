import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { articles } from "@/lib/articles";
import { GRADES } from "@/lib/grade-definitions";

const meta = readFileSync(new URL("../../src/components/ArticleMeta.tsx", import.meta.url), "utf8");

function pageSource(slug: string) {
  return readFileSync(new URL(`../../src/app/learn/${slug}/page.tsx`, import.meta.url), "utf8");
}

describe("article byline and grade explainer", () => {
  it("keeps the byline and the grade explainer in the shared article header", () => {
    expect(meta).toMatch(/By <Link\b[^>]*\bhref=\{editorialPath\}[^>]*>\{EDITORIAL\.name\}<\/Link>/);
    expect(meta).toContain("What this grade means");
    expect(meta).toContain("if (!a) throw new Error");
  });

  it("gives every evidence grade a definition the explainer can show", () => {
    const defined = new Set(GRADES.map((row) => row.grade));
    for (const article of articles) {
      expect(defined.has(article.grade), article.slug).toBe(true);
      expect(GRADES.find((row) => row.grade === article.grade)?.def.trim()).toBeTruthy();
    }
  });

  it("renders the shared header on every Learn article", () => {
    expect(articles.length).toBeGreaterThanOrEqual(49);
    for (const article of articles) {
      const src = pageSource(article.slug);
      const usesMeta = src.includes("<ArticleMeta");
      const usesAfterHours = src.includes("<AfterHoursArticle");
      expect(usesMeta || usesAfterHours, article.slug).toBe(true);
    }
  });
});
