import test from "node:test";
import assert from "node:assert/strict";
import {
  SCENARIOS,
  SCENARIO_PARAM,
  isKnownScenarioId,
  parseScenarioPreset,
  scenarioFromSearch,
  scenarioHref,
  stripScenarioParam,
} from "../src/lib/scenarios.ts";

test("known ids resolve, case and whitespace tolerant", () => {
  assert.equal(parseScenarioPreset("high-shbg-low-free-t")?.kind, "free-t");
  assert.equal(parseScenarioPreset("  HIGH-SHBG-LOW-FREE-T ")?.id, "high-shbg-low-free-t");
  assert.equal(parseScenarioPreset("ed-bundled-clinic")?.kind, "cost");
});

test("unknown, empty, malformed, and prototype ids fall back to null", () => {
  for (const bad of [null, undefined, "", "   ", "nope", "constructor", "__proto__", "toString",
    "high_shbg", "a".repeat(49), "x<script>", "../etc", "520"]) {
    assert.equal(parseScenarioPreset(bad as string | null | undefined), null, String(bad));
    assert.equal(isKnownScenarioId(bad), false, String(bad));
  }
  assert.equal(isKnownScenarioId(42), false);
  assert.equal(isKnownScenarioId({}), false);
});

test("scenarioFromSearch only applies a preset to the matching calculator", () => {
  assert.equal(scenarioFromSearch("?scenario=high-shbg-low-free-t", "free-t")?.totalT, "520");
  assert.equal(scenarioFromSearch("?scenario=high-shbg-low-free-t", "cost"), null);
  assert.equal(scenarioFromSearch("?scenario=ed-cash-vs-subscription", "cost")?.edChannel, "coupon");
  assert.equal(scenarioFromSearch("?scenario=ed-cash-vs-subscription", "free-t"), null);
});

test("scenarioFromSearch ignores value params: a URL can never inject health data", () => {
  const p = scenarioFromSearch(
    "?scenario=high-shbg-low-free-t&totalT=150&shbg=99&albumin=1&score=7&zip=10001",
    "free-t"
  );
  assert.ok(p);
  assert.equal(p.totalT, "520");
  assert.equal(p.shbg, "68");
  // Raw values alone, with no preset id, load nothing.
  assert.equal(scenarioFromSearch("?totalT=150&shbg=99", "free-t"), null);
});

test("scenarioFromSearch fallbacks: missing, repeated, garbage", () => {
  assert.equal(scenarioFromSearch(null, "free-t"), null);
  assert.equal(scenarioFromSearch(undefined, "cost"), null);
  assert.equal(scenarioFromSearch("", "cost"), null);
  assert.equal(scenarioFromSearch("?scenario=", "cost"), null);
  assert.equal(scenarioFromSearch("?scenario=%E0%A4%A", "cost"), null);
  assert.equal(
    scenarioFromSearch("?scenario=core-lab-panel&scenario=high-shbg-low-free-t", "free-t"),
    null,
    "ambiguous repeats load nothing"
  );
  assert.equal(scenarioFromSearch(new URLSearchParams({ scenario: "core-lab-panel" }), "free-t")?.id, "core-lab-panel");
});

test("every preset is internally consistent and contains no personal data fields", () => {
  const allowedKeys = new Set([
    "kind", "id", "label", "teaches", "totalT", "tUnit", "shbg", "albumin",
    "track", "drug", "edChannel", "dosesPerMonth", "consult", "trtChannel",
  ]);
  for (const [key, p] of Object.entries(SCENARIOS)) {
    assert.equal(p.id, key);
    assert.match(p.id, /^[a-z0-9-]{1,48}$/);
    assert.match(p.label, /^Hypothetical/, `${key} label must say it is hypothetical`);
    for (const k of Object.keys(p)) assert.ok(allowedKeys.has(k), `${key}.${k} not allowed`);
    if (p.kind === "free-t") {
      for (const v of [p.totalT, p.shbg, p.albumin]) assert.ok(Number(v) > 0);
    }
  }
  assert.ok(Object.isFrozen(SCENARIOS));
});

test("scenarioHref emits only the id and rejects unknown ids", () => {
  assert.equal(scenarioHref("/tools/free-testosterone", "high-shbg-low-free-t"),
    `/tools/free-testosterone?${SCENARIO_PARAM}=high-shbg-low-free-t`);
  assert.throws(() => scenarioHref("/tools/treatment-cost", "made-up"));
});

test("stripScenarioParam removes only the scenario param", () => {
  assert.equal(stripScenarioParam("https://x.test/tools/free-testosterone?scenario=core-lab-panel"), "/tools/free-testosterone");
  assert.equal(stripScenarioParam("https://x.test/t?utm_source=a&scenario=core-lab-panel#r"), "/t?utm_source=a#r");
  assert.equal(stripScenarioParam("not a url"), "not a url");
});
