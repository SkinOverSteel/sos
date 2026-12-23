export type QuoteAmounts = { monthly: string; fees: string; extras: string };
export const emptyQuote: QuoteAmounts = { monthly: "", fees: "", extras: "" };

// US dollar input, including copied currency strings. Reject misplaced
// separators instead of interpreting a decimal comma as a thousands mark.
function cents(input: string) {
  const value = input.trim().replace(/^\$\s*/, "");
  if (!/^(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{0,2})?|\.\d{1,2})$/.test(value)) return null;
  const [whole, fraction = ""] = value.replaceAll(",", "").split(".");
  const amount = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  return Number.isSafeInteger(amount * 14) ? amount : null;
}

export function annualQuote(quote: QuoteAmounts) {
  const monthly = cents(quote.monthly);
  const fees = cents(quote.fees);
  const extras = quote.extras.trim() ? cents(quote.extras) : 0;
  const invalid = {
    monthly: Boolean(quote.monthly.trim()) && monthly === null,
    fees: Boolean(quote.fees.trim()) && fees === null,
    extras: extras === null,
  };
  const total = monthly === null || fees === null || extras === null
    ? null : monthly * 12 + fees + extras;
  return { total, invalid, amountsInCents: { monthly, fees, extras } };
}
