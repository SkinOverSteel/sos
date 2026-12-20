import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { articles } from "@/lib/articles";
import ReadingLayout from "@/components/ReadingLayout";

test("reading pages lead with one hidden Morse 01 divider", () => {
  for (const route of ["learn", "guides", "about", "methodology", "reputation-vs-label", ...articles.map(a => a.slug)]) {
    const html = renderToStaticMarkup(createElement(ReadingLayout, { children: createElement("main", null, route) }));
    expect(html.match(/class="sos-seam" aria-hidden="true"/g)).toHaveLength(1);
    expect(html.match(/sos-seam__(dash|dot)/g)?.map(mark => mark.endsWith("dot") ? "." : "-").join("")).toBe("-----.----");
    expect(html.indexOf("sos-seam")).toBeLessThan(html.indexOf("<main>"));
  }
});
