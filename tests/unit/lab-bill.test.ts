import { expect, it } from "vitest";
import { compareLabs, keys, newLabQuote, reviewLab } from "@/lib/lab-bill";

const base = { ...newLabQuote(0),
  costs: { tests:"$80.01", draw:"10", processing:"5.99", facility:"30", consult:"0" } };
const other = { ...newLabQuote(1),
  costs: { tests:"100", draw:"0", processing:"0", facility:"0", consult:"0" } };

it("itemizes the fees that reverse a lower advertised test price", () => {
  expect(reviewLab(base).total).toBe(12600);
  expect(compareLabs([base,other],false)).toEqual([]);
  const [pair] = compareLabs([base,other],true);
  expect(pair.difference).toBe(2600);
  expect(pair.changes.reduce((sum,line) => sum + line.difference,0)).toBe(2600);
  expect(compareLabs([other,base],true)[0].difference).toBe(-2600);
});

it("counts each bundle once and allows explicit zeroes", () => {
  const cash = {...newLabQuote(2), costs:base.costs, included:{ draw:true, processing:true, facility:true }};
  expect(reviewLab(cash).total).toBe(8001);
  expect(compareLabs([base,other,cash],true).map(p => p.difference)).toEqual([2600,4599,1999]);
  expect(compareLabs([other,other],true)[0].difference).toBe(0);
});

it("never compares incomplete or malformed estimates", () => {
  for (const key of keys) for (const input of ["", " ", "-1", "1.001", "1e2", "10,25"]) {
    const invalid = {...base,costs:{...base.costs,[key]:input}};
    expect(reviewLab(invalid).total).toBeNull();
    expect(compareLabs([base,other,invalid],true)).toEqual([]);
  }
});
