import assert from "node:assert/strict";
import test from "node:test";
import { articles } from "../src/lib/articles.ts";

test("every article with a series belongs to After Hours", () => {
  for (const article of articles) {
    if (article.afterHoursSeries !== undefined) assert.equal(article.afterHours, true, article.slug);
  }
});

test("Miami After Hours contains exactly the curated articles", () => {
  const expected = [
    "high-testosterone-low-desire",
    "alcohol-exception",
    "south-beach-at-35",
    "bodybuilders-bedroom-paradox",
    "cialis-generation",
    "sex-on-drugs",
    "original-biohackers",
    "fertility-bill",
    "ghb-supplement-years",
    "sober-at-space",
    "six-am-physique-check",
    "alcohol-free-bodybuilder",
    "other-side-of-the-pump",
    "poppers-and-ed-pills",
    "sunday-crash",
    "what-was-in-the-pill",
    "afterparty-consent",
    "recovery-score",
    "overdose-on-a-night-out",
    "miami-vegas-after-dark",
  ];
  const actual = articles.filter(a => a.afterHoursSeries === "miami-after-hours").map(a => a.slug);
  assert.deepEqual(actual.sort(), expected.sort());
});
