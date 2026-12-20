import { ArticleEndPanel } from "@/components/ArticleEndPanel";
import { validateCta } from "@/lib/content/schema";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { RelatedArticles } from "@/components/RelatedArticles";
import { UtilityPanel } from "@/components/UtilityPanel";
import { articles } from "@/lib/articles";

test("homepage and all non-urgent article panels have one labelled ZIP field", () => {
  const home = renderToStaticMarkup(createElement(UtilityPanel, { idPrefix: "home", headingHidden: true, steel: true }));
  expect(home).toContain('for="home-zip"');
  expect(home.match(/name="zip"/g)).toHaveLength(1);
  for (const { slug } of articles) {
    const html = renderToStaticMarkup(createElement(RelatedArticles, { slug }));
    if (["overdose-on-a-night-out", "priapism-clock", "penile-injections", "stuck-cock-ring"].includes(slug)) {
      expect(html).not.toContain('name="zip"');
      continue;
    }
    expect(html).toContain(`for="article-${slug}-zip"`);
    expect(html.match(/name="zip"/g)).toHaveLength(1);
    expect(html).toContain(">Zip code</label>");
    expect(html).toContain('placeholder="75201"');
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
