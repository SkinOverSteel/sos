import assert from "node:assert/strict";
import test from "node:test";
import { getInteraction, interactionClaims, substances } from "../src/data/interactions.ts";
import { articles } from "../src/lib/articles.ts";
import { SOURCES } from "../src/lib/sources.ts";

const approved = [
  ["alcohol", "ghb", "sex-on-drugs", [1]],
  ["poppers", "sildenafil", "poppers-and-ed-pills", [1, 2]],
  ["poppers", "tadalafil", "sex-on-drugs", [3]],
  ["nitrates", "tadalafil", "cialis-generation", [2]],
] as const;

test("only the four approved pairs resolve, in either order, with their reviewed citations", () => {
  assert.equal(interactionClaims.length, approved.length);
  for (const [a, b, slug, sources] of approved) {
    const claim = getInteraction(a, b);
    assert.ok(claim, `${a} + ${b}`);
    assert.equal(getInteraction(b, a), claim);
    assert.equal(claim.verdict, "dont");
    assert.equal(claim.articleSlug, slug);
    assert.deepEqual(claim.sources, sources);
    assert.equal(claim.reviewed, "2026-12-17");
    assert.ok(claim.note.trim());
    for (const n of sources) assert.ok(SOURCES[slug][n - 1]?.url, `${slug} [${n}]`);
  }
});

test("substances have unique IDs and all references resolve to After Hours articles", () => {
  const ids = substances.map(item => item.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(new Set(ids), new Set(approved.flatMap(([a, b]) => [a, b])));
  for (const { articleSlug } of [...substances, ...interactionClaims]) {
    assert.ok(articles.some(article => article.slug === articleSlug && article.afterHours), articleSlug);
  }
});

test("unreviewed, identical and unrecognized IDs have no verdict", () => {
  for (const { id: a } of substances) {
    for (const { id: b } of substances) {
      if (!approved.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) {
        assert.equal(getInteraction(a, b), undefined);
      }
    }
    assert.equal(getInteraction(a, "unrecognized"), undefined);
    assert.equal(getInteraction("", a), undefined);
  }
});
