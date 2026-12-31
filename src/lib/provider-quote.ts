export type QuoteAmounts = { monthly: string; fees: string; extras: string };
export const emptyQuote: QuoteAmounts = { monthly: "", fees: "", extras: "" };

// US dollar input, including copied currency strings. Reject misplaced
// separators instead of interpreting a decimal comma as a thousands mark.
export function cents(input: string) {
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

export const services = ["Medication", "Appointments", "Lab work", "Supplies", "Other costs"] as const;
export type Service = typeof services[number];
export type Charge = {
  basis: "unknown" | "included" | "monthly" | "yearly" | "excluded";
  amount: string;
};
export type QuoteDraft = QuoteAmounts & {
  itemized?: boolean;
  charges?: Partial<Record<Service, Charge>>;
  questions?: string;
  terms?: Terms;
};

export function reviewQuote(draft: QuoteDraft) {
  const base = annualQuote(draft.itemized ? { ...draft, extras: "" } : draft);
  const gaps: string[] = [];
  for (const [key, label] of [["monthly", "monthly cost"], ["fees", "one-time fees"]] as const) {
    if (base.invalid[key]) gaps.push("Check " + label);
    else if (base.amountsInCents[key] === null) gaps.push("Missing " + label);
  }

  const lines = (draft.itemized ? services : []).map(service => {
    const charge: Charge = draft.charges?.[service] ?? { basis: "unknown", amount: "" };
    const { basis, amount } = charge;
    const billed = basis === "monthly" || basis === "yearly";
    const value = billed ? cents(amount) : null;
    const invalid = billed && value === null && !!amount.trim();
    const yearly = value === null ? null : value * (basis === "monthly" ? 12 : 1);
    if (basis === "unknown") gaps.push(service + " unconfirmed");
    if (basis === "excluded") gaps.push(service + " excluded");
    if (billed && value === null) gaps.push(service + (invalid ? " amount invalid" : " amount missing"));
    return { service, charge, billed, invalid, yearly };
  });

  if (!draft.itemized) {
    if (!draft.extras.trim()) gaps.push("Yearly extras unconfirmed");
    if (base.invalid.extras) gaps.push("Check yearly extras");
  }
  const extras = draft.itemized
    ? lines.reduce((sum, line) => sum + (line.yearly ?? 0), 0)
    : base.amountsInCents.extras;
  const sum = base.total === null ? null : base.total + (draft.itemized ? extras ?? 0 : 0);
  const overflow = sum !== null && !Number.isSafeInteger(sum);
  if (overflow) gaps.push("Combined amount too large");
  const invalid = { ...base.invalid, extras: base.invalid.extras || lines.some(line => line.invalid) || overflow };
  return {
    lines, gaps, invalid,
    amountsInCents: { ...base.amountsInCents, extras },
    total: invalid.extras ? null : sum,
  };
}

const prompts: Record<string, string> = {
  thirdPartyVerified: "Where can I check your current accreditation or independent verification?",
  credentialVerified: "How can I verify the credentials of the clinician or pharmacist?",
  priceTransparent: "Can I get a written breakdown of all charges before I pay?",
  privacyRespecting: "Who can access my information and how is it shared?",
  noDarkPatterns: "How do I cancel and what would I owe?",
  fastAccess: "How long does it take to get started?",
};

export function bookingQuestions(review: ReturnType<typeof reviewQuote>, unpublished: string[]) {
  const questions: string[] = [];
  if (review.amountsInCents.monthly === null) questions.push("What is the monthly charge?");
  if (review.amountsInCents.fees === null) questions.push("Are there one-time fees, and how much are they?");
  if (!review.lines.length) {
    questions.push(review.gaps.some(gap => gap.toLowerCase().includes("extras"))
      ? "What would I pay separately for medication, visits, lab work and supplies over a year?"
      : "Which services are covered by this quote and what costs extra?");
  } else {
    const missing = review.lines.filter(line => line.yearly === null && line.charge.basis !== "included");
    if (missing.length) questions.push("What would I pay separately for these items? " +
      missing.map(line => line.service.toLowerCase()).join(", ") + ".");
  }
  for (const key of unpublished) if (prompts[key]) questions.push(prompts[key]);
  return questions.join("\n");
}

type ReviewedProvider = {
  item: { slug: string; name: string; category: string };
  review: ReturnType<typeof reviewQuote>;
};

// Only compare the amounts actually entered. Unknown costs remain flagged
// even when their contribution to the current subtotal is zero.
export function compareQuotes(entries: ReviewedProvider[]) {
  if (entries.length < 2) return { notice: "", pairs: [] };
  if (entries.some(entry => entry.item.category !== entries[0].item.category)) {
    return { notice: "A pharmacy quote may cover medication alone. Compare visits and labs separately.", pairs: [] };
  }
  if (entries.some(entry => entry.review.total === null)) {
    return { notice: "Complete each quote to compare totals.", pairs: [] };
  }

  const pairs = entries.flatMap((first, index) => entries.slice(index + 1).map(second => {
    const delta = first.review.total! - second.review.total!;
    const [from, to] = delta > 0 ? [first, second] : [second, first];
    const a = from.review.amountsInCents;
    const b = to.review.amountsInCents;
    const itemized = from.review.lines.length > 0 && to.review.lines.length > 0;
    const changes = [
      { label: "12 monthly payments", cents: (b.monthly! - a.monthly!) * 12 },
      { label: "One-time fees", cents: b.fees! - a.fees! },
      ...(itemized ? services.map((label, i) => ({
        label,
        cents: (to.review.lines[i].yearly ?? 0) - (from.review.lines[i].yearly ?? 0),
      })) : [{ label: "Yearly extras", cents: b.extras! - a.extras! }]),
    ].filter(change => change.cents !== 0);
    return {
      key: first.item.slug + "/" + second.item.slug,
      from: from.item.name, to: to.item.name,
      gap: Math.abs(delta), changes,
      partial: Boolean(from.review.gaps.length || to.review.gaps.length),
    };
  }));
  return { notice: "", pairs };
}

export const projectionMonths = 36;

export function projectQuote({ item, review }: ReviewedProvider) {
  const { monthly, fees } = review.amountsInCents;
  if (review.total === null || monthly === null || fees === null) return null;

  // Derive recurring costs from the validated active quote, never hidden inputs.
  const yearly = review.total - fees;
  if (!Number.isSafeInteger(fees + yearly * 3)) return null;
  const monthlyItems = review.lines.reduce((sum, line) =>
    sum + (line.charge.basis === "monthly" ? (line.yearly ?? 0) / 12 : 0), 0);
  const recurring = monthly + monthlyItems;
  const annualExtras = !review.lines.length && review.gaps.length ? null : yearly - recurring * 12;

  // Round cumulative amounts only. Carry fractional cents across months so
  // every anniversary agrees with the yearly quote, even for odd-cent extras.
  const totals = Array.from({ length: projectionMonths + 1 }, (_, month) =>
    fees + Math.floor(yearly / 12) * month + Math.round((yearly % 12) * month / 12));
  return { ...item, fees, recurring, annualExtras, totals, gaps: review.gaps };
}

export type Projection = NonNullable<ReturnType<typeof projectQuote>>;

export function crossover(a: Projection, b: Projection) {
  if (a.category !== b.category) return null;
  const [early, late] = a.fees <= b.fees ? [a, b] : [b, a];
  if (early.fees === late.fees) {
    if (early.totals[36] === late.totals[36]) return "Both projections are equal throughout.";
    const lower = early.totals[36] < late.totals[36] ? early : late;
    const other = lower === early ? late : early;
    const start = lower.totals.findIndex((value, i) => value < other.totals[i]);
    return `Upfront fees are equal. ${lower.name} first costs less in month ${start}.`;
  }
  const pass = late.totals.findIndex((value, month) => value < early.totals[month]);
  const tie = early.totals.findIndex((value, month) => value === late.totals[month]);
  if (pass < 0) {
    if (tie >= 0) return `The projections tie in month ${tie}. Neither overtakes the other within 36 months.`;
    return `${early.name} stays lower through month 36.`;
  }
  const lead = tie > 0 && tie < pass ? `The projections tie in month ${tie}. ` : "";
  return lead + `${late.name} first costs less in month ${pass}.`;
}

export type Terms = {
  renewal?: "none" | "monthly" | "other";
  minimum?: string;
  notice?: string;
  fee?: string;
};

function months(value = "") {
  return /^\d{1,2}$/.test(value.trim()) && Number(value) <= projectionMonths ? Number(value) : null;
}

export function leavingCosts(row: Projection | null, terms: Terms = {}) {
  const { renewal } = terms;
  const simple = renewal === "none";
  const minimum = simple ? 0 : months(terms.minimum);
  const notice = simple ? 0 : months(terms.notice);
  const fee = simple ? 0 : cents(terms.fee ?? "");
  const questions: string[] = [];
  if (!renewal) questions.push("Does this renew automatically, and how often?");
  if (renewal === "other") {
    questions.push("What is the renewal date and the last day to opt out?",
      "What would I owe if I gave notice after 3, 6 or 12 months, including any fees or refunds?");
  } else {
    if (minimum === null) questions.push("How long is the minimum paid term?");
    if (notice === null) questions.push("How much notice do you need and when does billing stop?");
    if (fee === null) questions.push("Is there an exit fee and when does it apply?");
  }
  if (!simple) questions.push("How do I cancel and get written confirmation?");
  const ready = renewal === "monthly" || simple;
  const scenarios = ready && row && minimum !== null && notice !== null && fee !== null
    ? [3,6,12].map(month => {
        const end = Math.max(minimum, month + notice);
        const total = row.totals[end] + fee;
        if (end > projectionMonths || !Number.isSafeInteger(total)) return { month, end, total: null, extra: null };
        return { month, end, total, extra: total - row.totals[month] };
      }) : [];
  return { questions, scenarios, minimum, notice, fee };
}
