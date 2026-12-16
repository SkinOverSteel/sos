import assert from "node:assert/strict";
import test from "node:test";
import { articles } from "../src/lib/articles.ts";
import { related } from "../src/lib/related.ts";

test("each article has an explicit list of valid, distinct recommendations", () => {
  const slugs = new Set(articles.map(article => article.slug));
  assert.deepEqual(new Set(Object.keys(related)), slugs);
  for (const [slug, targets] of Object.entries(related)) {
    assert.equal(new Set(targets).size, targets.length, slug);
    for (const target of targets) {
      assert.notEqual(target, slug);
      assert.ok(slugs.has(target), slug + " links to missing " + target);
    }
  }
});
