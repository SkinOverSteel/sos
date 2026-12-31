import { expect, it } from "vitest";
import { leavingCosts, projectQuote, crossover, compareQuotes, type QuoteDraft, annualQuote, emptyQuote, reviewQuote, bookingQuestions } from "@/lib/provider-quote";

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

function provider(name: string, quote: Partial<QuoteDraft>, category = "Clinic") {
  return {
    item: { name, slug: name, category },
    review: reviewQuote({ monthly: "100", fees: "0", extras: "0", ...quote }),
  };
}

it("reverses direction when costs cross and reconciles every pair to the cent", () => {
  const a = provider("A", { extras: "" });
  const b = provider("B", { monthly: "110" });
  const c = provider("C", { fees: ".01" });
  expect(compareQuotes([a,b]).pairs[0]).toMatchObject({ from: "B", to: "A", gap: 12000, partial: true });
  const updated = provider("A", { extras: "240" });
  const { pairs } = compareQuotes([updated,b,c]);
  expect(pairs).toHaveLength(3);
  expect(pairs[0]).toMatchObject({ from: "A", to: "B", gap: 12000, partial: false });
  expect(pairs[0].changes.map(x => x.cents)).toEqual([12000,-24000]);
  for (const pair of pairs) {
    expect(pair.changes.reduce((sum, x) => sum + x.cents, 0)).toBe(-pair.gap);
  }
});

it("shows offsetting service costs for ties and groups extras for unlike formats", () => {
  const a = provider("A", { itemized: true, charges: { Medication: { basis: "monthly", amount: "10" } } });
  const b = provider("B", { itemized: true, charges: { Supplies: { basis: "yearly", amount: "120" } } });
  const tie = compareQuotes([a,b]).pairs[0];
  expect(tie.gap).toBe(0);
  expect(tie.changes).toEqual([{ label: "Medication", cents: 12000 }, { label: "Supplies", cents: -12000 }]);
  expect(compareQuotes([a,provider("C", {})]).pairs[0].changes).toEqual([{ label: "Yearly extras", cents: -12000 }]);
});

it("withholds differences for incomplete, invalid, single and mixed quotes", () => {
  const a = provider("A", {});
  for (const entries of [[a], [a, provider("B", { monthly: "" })], [a, provider("B", { fees: "-1" })],
    [a, provider("B", {}, "Pharmacy")]]) {
    expect(compareQuotes(entries).pairs).toEqual([]);
  }
});

it("counts upfront fees once and separates a tie from a change in lead", () => {
  const a = projectQuote(provider("A", { fees: "120" }))!;
  const b = projectQuote(provider("B", { monthly: "110" }))!;
  expect([0,12,24,36].map(m => a.totals[m])).toEqual([12000,132000,252000,372000]);
  expect([0,12,24,36].map(m => b.totals[m])).toEqual([0,132000,264000,396000]);
  expect(crossover(a,b)).toBe("The projections tie in month 12. A first costs less in month 13.");
  expect(crossover(b,a)).toBe(crossover(a,b));
});

it("carries fractional cents and counts only active itemized charges", () => {
  const entry = provider("A", { itemized: true, extras: "999", charges: {
    Medication: { basis: "monthly", amount: "5" },
    "Lab work": { basis: "yearly", amount: ".07" },
    Supplies: { basis: "included", amount: "200" },
  } });
  const row = projectQuote(entry)!;
  expect(row.recurring).toBe(10500);
  expect(row.annualExtras).toBe(7);
  expect(row.totals[12]).toBe(entry.review.total);
  expect(row.totals[36]).toBe(378021);
  expect(row.gaps).toContain("Appointments unconfirmed");
});

it("keeps missing, invalid, oversized and unlike quotes distinct", () => {
  expect(projectQuote(provider("A", { extras: "" }))!.annualExtras).toBeNull();
  expect(projectQuote(provider("A", { fees: "" }))).toBeNull();
  expect(projectQuote(provider("A", { extras: "-1" }))).toBeNull();
  expect(projectQuote(provider("A", { monthly: "3000000000000" }))).toBeNull();
  const a = projectQuote(provider("A", {}))!;
  expect(crossover(a, projectQuote(provider("B", {}, "Pharmacy"))!)).toBeNull();
  expect(crossover(a, projectQuote(provider("B", {}))!)).toContain("equal throughout");
  expect(crossover(a, projectQuote(provider("B", { fees: "1" }))!)).toContain("A stays lower");
  expect(crossover(a, projectQuote(provider("B", { monthly: "101" }))!)).toContain("month 1.");
});

it("overlaps notice with minimum payments and counts flat fees once", () => {
  const row = projectQuote(provider("A", {fees:"25", extras:"120"}));
  const result = leavingCosts(row, {renewal:"monthly", minimum:"6", notice:"1", fee:"15.50"});
  expect(result.scenarios).toEqual([
    {month:3, end:6, total:70050, extra:34550},
    {month:6, end:7, total:81050, extra:12550},
    {month:12, end:13, total:147050, extra:12550},
  ]);
  expect(result.questions).toEqual(["How do I cancel and get written confirmation?"]);
});

it("distinguishes unconfirmed terms, nonrenewing care and nonstandard agreements", () => {
  const row = projectQuote(provider("A", {}));
  expect(leavingCosts(row).questions).toHaveLength(5);
  expect(leavingCosts(row, {renewal:"other"}).scenarios).toEqual([]);
  expect(leavingCosts(row, {renewal:"none", fee:"500"}).scenarios[0]).toEqual({
    month:3, end:3, total:30000, extra:0,
  });
  for (const notice of ["", "0.5", "-3", "37", "30 days"]) {
    expect(leavingCosts(row, {renewal:"monthly", notice, minimum:"0", fee:"0"}).scenarios).toEqual([]);
  }
  expect(leavingCosts(row, {renewal:"monthly", notice:"1", minimum:"0", fee:"-1"}).scenarios).toEqual([]);
  expect(leavingCosts(row, {renewal:"monthly", notice:"26", minimum:"0", fee:"0"}).scenarios[2].total).toBeNull();
});
