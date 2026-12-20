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
