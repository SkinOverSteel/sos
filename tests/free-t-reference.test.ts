import test from "node:test";
import assert from "node:assert/strict";
import { compareFreeT, emptyInterval, freeUnits } from "../src/lib/free-t-reference.ts";

test("free T endpoints are inclusive across compatible units", () => {
  for (const unit of freeUnits) {
    const factor = { "ng/dL": 28.84, "pg/mL": 288.4, "pmol/L": 1000, "nmol/L": 1 }[unit];
    const interval = { low: String(factor / 2), high: String(factor), confirmed: true, unit };
    assert.equal(compareFreeT(0.5, interval)?.position, 20);
    assert.equal(compareFreeT(1, interval)?.position, 80);
    assert.equal(compareFreeT(1, interval)?.status, "Within");
    assert.equal(compareFreeT(0.499999, interval)?.status, "Below");
    assert.equal(compareFreeT(1.000001, interval)?.status, "Above");
    assert.equal(compareFreeT(100, interval)?.position, 100);
  }
});

test("missing, reversed or unconfirmed limits never classify", () => {
  const limits = { ...emptyInterval, low: "1", high: "10" };
  assert.equal(compareFreeT(1, limits), null);
  for (const low of ["", "-2", "10", "11"]) {
    assert.equal(compareFreeT(1, { ...limits, low, confirmed: true }), null);
  }
});

test("only finite positive values get a marker and off-scale values are flagged", () => {
  const limits = { ...emptyInterval, low: "5", high: "10", confirmed: true };
  for (const n of [NaN, Infinity, -1, 0]) assert.equal(compareFreeT(n, limits), null);
  assert.equal(compareFreeT(0.01, limits)?.clipped, true);
  assert.equal(compareFreeT(0.3, limits)?.clipped, false);
  assert.equal(compareFreeT(1, limits)?.clipped, true);
});
