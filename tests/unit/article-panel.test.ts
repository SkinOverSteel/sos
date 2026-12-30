import { ArticleEndPanel } from "@/components/ArticleEndPanel";
import { validateCta } from "@/lib/content/schema";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { RelatedArticles } from "@/components/RelatedArticles";
import { UtilityPanel } from "@/components/UtilityPanel";
import { articles } from "@/lib/articles";
import { GET } from "@/app/article-index.json/route";
import { destination, type SearchItem } from "@/lib/article-search";
import { nextSteps } from "@/lib/related";

test("the care utility keeps its ZIP field and each story ends in one action", () => {
  const home = renderToStaticMarkup(createElement(UtilityPanel, { idPrefix: "home", headingHidden: true, steel: true }));
  expect(home).toContain('for="home-zip"');
  expect(home.match(/name="zip"/g)).toHaveLength(1);
  for (const { slug } of articles) {
    const html = renderToStaticMarkup(createElement(RelatedArticles, { slug }));
    expect(html).not.toContain("<input");
    expect(html.match(/<a /g), slug).toHaveLength(1);
    expect(html).toContain('class="next-reading"');
    expect(html, slug).toContain(`href="${nextSteps[slug].href}"`);
    expect(html, slug).toContain(nextSteps[slug].label);
  }
});

test("endings use published articles, tools, guides, lab sections or public utilities", async () => {
  const index: SearchItem[] = await GET().json();
  const published = new Set([...index.map(destination), "/support", "/log"]);
  for (const [slug, { href }] of Object.entries(nextSteps)) {
    expect(published.has(href), `${slug} leads to ${href}`).toBe(true);
  }
});

test("an article CTA replaces the section links and keeps ZIP", () => {
  const props = { slug: "sample", section: "Choosing care" };
  const fallback = renderToStaticMarkup(createElement(ArticleEndPanel, props));
  expect(fallback).toContain('href="/tools/treatment-cost"');
  expect(fallback).toContain('href="/log"');
  const cta = { label: "Self-check", blurb: "Five questions", href: "/tools/erectile-function-score" };
  const html = renderToStaticMarkup(createElement(ArticleEndPanel, { ...props, cta }));
  expect(html).toContain('name="zip"');
  expect(html).toContain(cta.href);
  expect(html).toContain(cta.blurb);
  expect(html).not.toContain('href="/log"');
  for (const href of ["//example.org", "/\\example.org", "javascript:x", "https://example.org", "/%2fexample.org", "/..//example.org", "", 7]) {
    expect(() => validateCta({ ...cta, href })).toThrow();
  }
  expect(() => validateCta({ ...cta, label: " " })).toThrow();
  expect(() => validateCta({ ...cta, blurb: undefined })).toThrow();
});
