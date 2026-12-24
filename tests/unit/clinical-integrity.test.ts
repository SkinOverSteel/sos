import { expect, test } from "vitest";
import { evidence } from "@/assets/brand/signals";
import { articles } from "@/lib/articles";
import { clinicianReview } from "@/lib/review";
import { SOURCES } from "@/lib/sources";

test("each article has a unique identity and citations belong to known articles", () => {
  const slugs = new Set(articles.map(article => article.slug));
  expect(slugs.size).toBe(articles.length);
  for (const slug of Object.keys(SOURCES)) expect(slugs.has(slug), slug).toBe(true);
});

test.each(articles)("$slug has valid editorial metadata and sources", article => {
  expect(Object.hasOwn(evidence, article.grade)).toBe(true);
  for (const date of [article.published, article.reviewed, article.updated, article.clinicianReview?.date]) {
    if (!date) continue;
    expect(new Date(date).toISOString().slice(0, 10)).toBe(date);
  }
  expect(article.reviewed >= article.published).toBe(true);
  // `updated` exists only to show an edit the last review didn't cover.
  if (article.updated) expect(article.updated > article.reviewed).toBe(true);
  expect(() => clinicianReview(article)).not.toThrow();
  const sources = SOURCES[article.slug] ?? [];
  expect(sources.length).toBeGreaterThan(0);
  for (const source of sources) {
    expect(source.title.trim()).toBeTruthy();
    expect(new URL(source.url).protocol).toMatch(/^https?:$/);
  }
});

test("retatrutide stays within the editorial grade restriction", () => {
  const article = articles.find(item => item.slug === "retatrutide");
  expect(["emerging", "anecdote"]).toContain(article?.grade);
});
