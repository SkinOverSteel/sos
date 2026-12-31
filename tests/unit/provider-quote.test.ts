import { expect, it } from "vitest";
import { annualQuote, emptyQuote, reviewQuote, bookingQuestions } from "@/lib/provider-quote";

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

it("keeps blank extras distinct from a confirmed zero", () => {
  const partial = reviewQuote({ monthly: "100", fees: "0", extras: "" });
  expect(partial.total).toBe(120000);
  expect(partial.gaps).toContain("Yearly extras unconfirmed");
  expect(reviewQuote({ monthly: "100", fees: "0", extras: "0" }).gaps).toEqual([]);
  expect(bookingQuestions(partial, ["noDarkPatterns"])).toContain("cancel");
});

it("uses just the active extras mode, counting included and excluded charges once or never", () => {
  const review = reviewQuote({
    monthly: "100", fees: "25", extras: "999", itemized: true,
    charges: {
      Medication: { basis: "monthly", amount: "10.01" },
      "Lab work": { basis: "yearly", amount: "60" },
      Supplies: { basis: "included", amount: "999" },
      Appointments: { basis: "excluded", amount: "100" },
    },
  });
  expect(review.total).toBe(140512);
  expect(review.gaps).toEqual(["Appointments excluded", "Other costs unconfirmed"]);
  expect(bookingQuestions(review, [])).toContain("appointments, other costs");
});

it("flags missing and malformed items without exporting an invalid sum", () => {
  const quote = { monthly: "20", fees: "0", extras: "", itemized: true };
  for (const amount of ["", "-10", "1.234"]) {
    const review = reviewQuote({ ...quote, charges: { Supplies: { basis: "monthly", amount } } });
    expect(review.total).toBe(amount ? null : 24000);
    expect(review.gaps.join(" ")).toContain(amount ? "amount invalid" : "amount missing");
  }
});
