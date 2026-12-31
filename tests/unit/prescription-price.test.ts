import { expect, it } from "vitest";
import { blankQuote, fields, priceGap, projectPrice, units } from "@/lib/prescription-price";

const base = { ...blankQuote("Insurance"), quantity:"30", price:"15", delivery:"0", monthly:"0", annual:"0" };

it("reconciles a cheaper fill with a higher delivered cost", () => {
  const a = projectPrice(base,360)!;
  const b = projectPrice({...base, payment:"Cash", price:"10", delivery:"6"},360)!;
  expect(priceGap(b,a)).toEqual({medication:-6000, fees:7200, total:1200});
  expect(priceGap(a,b).total).toBe(-1200);
});

it("uses full fills, keeps cents and charges annual fees once", () => {
  const row = projectPrice({...base,quantity:"90",price:"$30.01",delivery:".01",monthly:"1.25",annual:"10"},365)!;
  expect(row).toMatchObject({fills:5,purchased:450,medication:15005,shipping:5,subscription:1500,annual:1000,total:17510});
  expect(priceGap(projectPrice(base,360)!,projectPrice({...base,quantity:"90",price:"45"},360)!)).toEqual({medication:0,fees:0,total:0});
});

it("keeps unknowns and invalid or unsafe numbers out of results", () => {
  for (const key of fields) {
    for (const bad of [""," ","-1","1.001","1e3"]) expect(projectPrice({...base,[key]:bad},360)).toBeNull();
  }
  for (const bad of ["0","1.5","-1","1e2","1000000"]) expect(units(bad)).toBeNull();
  expect(projectPrice({...base,price:"0"},1)?.total).toBe(0);
  expect(projectPrice({...base,quantity:"1",price:"100000000000"},999999)).toBeNull();
  expect(projectPrice(base,null)).toBeNull();
});
