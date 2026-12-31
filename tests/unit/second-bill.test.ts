import { expect, it } from "vitest";
import { fields, reconcile } from "@/lib/second-bill";

const bill = {share:"$40", paid:"15", balance:"40"};
it("checks one matched claim and counts the receipt once", () => {
  expect(reconcile(bill,false)).toBeNull();
  expect(reconcile(bill,true)).toEqual({kind:"compare",remaining:2500,difference:1500});
  expect(reconcile({...bill,balance:"24.99"},true)).toEqual({kind:"compare",remaining:2500,difference:-1});
  expect(reconcile({...bill,paid:"0"},true)).toEqual({kind:"compare",remaining:4000,difference:0});
});

it("flags excess payments for review without a negative balance", () => {
  expect(reconcile({...bill,paid:"40.01"},true)).toEqual({kind:"check",excess:1});
});

it("distinguishes unknowns and invalid amounts from zero", () => {
  for (const key of fields) for (const input of [""," ","-1",".001","1e3","1,00","abc"]) {
    expect(reconcile({...bill,[key]:input},true)).toBeNull();
  }
  expect(reconcile({share:"0",paid:"0",balance:"0"},true)).toEqual({kind:"compare",remaining:0,difference:0});
});
