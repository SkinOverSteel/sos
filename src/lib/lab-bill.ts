import { cents } from "./provider-quote";

export const charges = {
  tests: "Ordered tests or panel",
  draw: "Collection or blood draw",
  processing: "Processing or send-out",
  facility: "Facility fee",
  consult: "Consultation or results review",
};
export type Charge = keyof typeof charges;
export const keys = Object.keys(charges) as Charge[];
export type LabQuote = {
  site: string;
  payment: string;
  costs: Record<Charge, string>;
  included: Partial<Record<Charge, boolean>>;
};

export function newLabQuote(index: number): LabQuote {
  return {
    site: index === 0 ? "Hospital" : "Independent lab",
    payment: index === 2 ? "Direct pay" : "Insurance",
    costs: { tests: "", draw: "", processing: "", facility: "", consult: "" },
    included: {},
  };
}

export function reviewLab(quote: LabQuote) {
  const lines = keys.map(key => {
    const included = key !== "tests" && !!quote.included[key];
    const raw = quote.costs[key].trim();
    const amount = included ? 0 : cents(raw);
    return { key, label: charges[key], included, amount, invalid: amount === null && !!raw };
  });
  const gaps = lines.filter(line => line.amount === null);
  const subtotal = lines.reduce((sum, line) => sum + (line.amount ?? 0), 0);
  const total = gaps.length ? null : subtotal;
  return { lines, gaps, total };
}

export function compareLabs(quotes: LabQuote[], matched: boolean) {
  if (!matched || quotes.length < 2) return [];
  const reviews = quotes.map(reviewLab);
  if (reviews.some(row => row.total === null)) return [];
  return reviews.flatMap((a,i) => reviews.slice(i + 1).map((b,j) => ({
    first: i, second: i + j + 1,
    difference: a.total! - b.total!,
    changes: a.lines.map((line,k) => ({
      label: line.label, difference: line.amount! - b.lines[k].amount!,
      bundled: line.included || b.lines[k].included,
    })).filter(line => line.difference !== 0),
  })));
}
