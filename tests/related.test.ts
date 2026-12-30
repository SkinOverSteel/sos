import assert from "node:assert/strict";
import test from "node:test";
import { articles } from "../src/lib/articles.ts";
import { nextSteps } from "../src/lib/related.ts";

test("every article has one named, internal ending and every reading path terminates", () => {
  const slugs = new Set(articles.map(a => a.slug));
  assert.deepEqual(new Set(Object.keys(nextSteps)), slugs);
  for (const start of slugs) {
    const seen = new Set<string>();
    let slug = start;
    while (true) {
      assert.ok(slugs.has(slug), `Missing article on path from ${start}: ${slug}`);
      assert.ok(!seen.has(slug), `Reading loop: ${[...seen, slug].join(" → ")}`);
      seen.add(slug);
      const { href, label } = nextSteps[slug];
      assert.ok(label.trim(), slug);
      assert.match(href, /^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*(?:#[a-z0-9-]+)?$/, slug);
      if (!href.startsWith("/learn/")) break;
      slug = href.slice("/learn/".length).split("#")[0];
    }
  }
});

test("urgent endings go straight to support", () => {
  for (const slug of ["overdose-on-a-night-out", "priapism-clock", "stuck-cock-ring", "after-chemsex", "poppers-and-ed-pills"]) {
    assert.deepEqual(nextSteps[slug], { href: "/support", label: "Get support now" }, slug);
  }
});

test("the editorial paths lead to the intended next question or tool", () => {
  const examples = {
    "original-biohackers": "/learn/ghb-supplement-years",
    "pegym-decade": "/learn/enhancement",
    "alcohol-exception": "/learn/alcohol-free-bodybuilder",
    "morning-erections": "/learn/sleep-and-erections",
    "what-it-costs": "/tools/treatment-cost",
  };
  for (const [slug, href] of Object.entries(examples)) assert.equal(nextSteps[slug].href, href, slug);
});
