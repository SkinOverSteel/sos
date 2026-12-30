import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { articles } from "../src/lib/articles.ts";
import { moments } from "../src/lib/moments.ts";
import { momentGroups, scenePlate } from "../src/lib/moment-groups.ts";

test("each article has a single place in the moment index and a distinct opening word", () => {
  const slugs = articles.map(a => a.slug).sort();
  assert.deepEqual(Object.keys(moments).sort(), slugs);
  assert.deepEqual(momentGroups.flatMap(g => g.slugs).sort(), slugs);
  assert.equal(momentGroups.length, 6);
  const words = new Set<string>();
  for (const { slugs } of momentGroups) {
    assert.ok(slugs.length && slugs.length <= 18);
    for (const slug of slugs) {
      const word = moments[slug].title.toLowerCase().match(/[a-z]+/i)![0];
      // Any pair could become neighbors when sorting or filtering.
      assert.ok(!words.has(word), `${slug} repeats "${word}"`);
      words.add(word);
    }
  }
});

test("no article uses the cover or shares a photograph with more than eleven others", () => {
  const cover = readFileSync("public" + scenePlate().src);
  const uses = new Map<string, number>();
  for (const {slug} of articles) {
    const {src, alt} = scenePlate(slug);
    const photo = readFileSync("public" + src);
    assert.ok(!photo.equals(cover), slug);
    assert.ok(alt.trim(), slug);
    const key = photo.toString("base64");
    uses.set(key, (uses.get(key) ?? 0) + 1);
    assert.ok(uses.get(key)! <= 12, src);
  }
});
