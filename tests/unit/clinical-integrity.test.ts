import { expect, test } from "vitest";
import { evidence } from "@/assets/brand/signals";
import { articles } from "@/lib/articles";
import { SOURCES } from "@/lib/sources";

test("each article has a unique identity and citations belong to known articles", () => {
  const slugs = new Set(articles.map(article => article.slug));
  expect(slugs.size).toBe(articles.length);
  for (const slug of Object.keys(SOURCES)) expect(slugs.has(slug), slug).toBe(true);
});

test.each(articles)("$slug has valid editorial metadata and sources", article => {
  expect(Object.hasOwn(evidence, article.grade)).toBe(true);
  for (const date of [article.published, article.reviewed]) {
    expect(new Date(date).toISOString().slice(0, 10)).toBe(date);
  }
  expect(article.reviewed >= article.published).toBe(true);
  if (article.reviewer) {
    expect(article.reviewer.name.trim()).toBeTruthy();
    expect(article.reviewer.credentials.trim()).toBeTruthy();
  }
  // Existing unsourced product guide is documented in src/lib/sources.ts.
  const sources = SOURCES[article.slug] ?? [];
  if (article.slug !== "product-forms") expect(sources.length).toBeGreaterThan(0);
  for (const source of sources) {
    expect(source.title.trim()).toBeTruthy();
    expect(new URL(source.url).protocol).toMatch(/^https?:$/);
  }
});

test("retatrutide stays within the editorial grade restriction", () => {
  const article = articles.find(item => item.slug === "retatrutide");
  expect(["emerging", "anecdote"]).toContain(article?.grade);
});
