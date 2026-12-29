import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { articles } from "@/lib/articles";
import { ArticleArt, EditorialFrame } from "@/components/EditorialFrame";
import { frames, panoramas } from "@/assets/brand/editorial";
import Learn from "@/app/learn/layout";
import Guides from "@/app/guides/layout";
import About from "@/app/about/layout";
import Methodology from "@/app/methodology/layout";
import Series from "@/app/reputation-vs-label/layout";

test("Learn lets the scene reach both edges without a paper wrapper", () => {
  expect(renderToStaticMarkup(createElement(Learn, null, createElement("main")))).toBe("<main></main>");
});

test("reference pages lead with one hidden Morse 01 divider", () => {
  for (const Layout of [Guides, About, Methodology, Series]) {
    const html = renderToStaticMarkup(createElement(Layout, null, createElement("main")));
    expect(html.match(/class="sos-seam" aria-hidden="true"/g)).toHaveLength(1);
    expect(html.match(/sos-seam__(dash|dot)/g)?.map(mark => mark.endsWith("dot") ? "." : "-").join("")).toBe("-----.----");
    expect(html.indexOf("sos-seam")).toBeLessThan(html.indexOf("<main>"));
  }
});


test("all photographic frames have a treatment and plates retain their own artwork", () => {
  const treatments = new Set<string>();
  for (const frame of [...Object.values(frames), ...panoramas, "neck", "window", "hands", "profile", "linen"] as const) {
    const html = renderToStaticMarkup(createElement(EditorialFrame, { frame }));
    const treatment = html.match(/data-frame-treatment="(\w+)"/)?.[1];
    expect(treatment).toBeDefined();
    if (treatment) treatments.add(treatment);
  }
  expect(treatments).toEqual(new Set(["grain", "halftone", "engraving", "duotone"]));
  for (const { slug } of articles) {
    expect(renderToStaticMarkup(createElement(ArticleArt, { slug }))).toMatch(/data-frame-treatment|engraved-plate/);
  }
});
