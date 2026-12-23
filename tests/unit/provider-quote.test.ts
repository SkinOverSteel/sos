import { expect, it } from "vitest";
import { annualQuote, emptyQuote } from "@/lib/provider-quote";

it("sums monthly charges, one-time fees and separately billed care in cents", () => {
  expect(annualQuote({monthly:"$100.01",fees:".50",extras:"$1,200.20"}).total).toBe(240082);
  expect(annualQuote({monthly:" 0 ",fees:"0",extras:""}).total).toBe(0);
  expect(annualQuote({...emptyQuote,monthly:"100"}).total).toBeNull();
});

it("keeps invalid extras out of the summary instead of rounding or ignoring them", () => {
  for (const extras of ["125,50","-1","1.001","1e5","$", "1,1,000","999999999999999"]) {
    const result = annualQuote({monthly:"10",fees:"0",extras});
    expect(result.total).toBeNull();
    expect(result.invalid.extras).toBe(true);
  }
});
