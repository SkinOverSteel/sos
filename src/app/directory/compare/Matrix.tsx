"use client";

import { useSearchParams } from "next/navigation";
import { Field } from "@/components/Field";
import { useState, useSyncExternalStore } from "react";
import { annualQuote, emptyQuote, type QuoteAmounts } from "@/lib/provider-quote";
import type { TrustCriterion } from "@/lib/providers";

const narrow = () => window.matchMedia("screen and (max-width: 719px)");
function subscribe(update: () => void) {
  const media = narrow();
  media.addEventListener("change",update);
  return () => media.removeEventListener("change",update);
}

type Listing = {slug:string; name:string; marks:string[]; checked?:string; category:string; jurisdictions:string; referral:boolean};

export function Matrix({listings,criteria}: {listings:Listing[]; criteria:TrustCriterion[]}) {
  const params = useSearchParams();
  const mobile = useSyncExternalStore(subscribe, () => narrow().matches, () => false);
  const selected = [...new Set(["a","b","c"].map(key => params.get(key)))]
    .map(slug => listings.find(item => item.slug === slug)).filter(item => !!item);
  if (!selected.length) return <p className="my-6"><a href="/directory">Choose up to three providers in the directory.</a></p>;

  const names = selected.map(item => item.name);
  const labels = [...criteria.map(({label,weight}) => <>{label}<small>Weight {weight}</small></>), "Last checked"];
  const values = selected.map(({marks,checked}) => [...marks,checked ?? "Unknown"]);
  const columns = mobile ? labels : names;
  const rows = mobile ? names : labels;
  return <>
  <div className="matrix" role="region" aria-label="Provider comparison" tabIndex={0}>
    <table>
      <thead><tr><th scope="col">{mobile ? "Provider" : "Criterion"}</th>
        {columns.map((column,i) => <th scope="col" key={i}>{column}</th>)}
      </tr></thead>
      <tbody>{rows.map((row,i) => <tr key={i}>
        <th scope="row">{row}</th>
        {columns.map((_,j) => {
          const value = mobile ? values[i][j] : values[j][i];
          const label = ({"✓":"Met","–":"Not published","✗":"Not met"} as Record<string,string>)[value];
          return <td key={j}>{label ? <span role="img" aria-label={label} title={label}>{value}</span> : value}</td>;
        })}
      </tr>)}</tbody>
    </table>
  </div>
  <QuoteComparison key={selected.map(item => item.slug).join("/")} selected={selected} criteria={criteria} />
  </>;
}

const dollars = new Intl.NumberFormat("en-US", {style:"currency", currency:"USD"});

function QuoteComparison({selected, criteria}: {selected: Listing[]; criteria: TrustCriterion[]}) {
  const [quotes, setQuotes] = useState<Record<string, QuoteAmounts>>({});
  const entries = selected.map(item => {
    const amounts = quotes[item.slug] ?? emptyQuote;
    return {item, amounts, ...annualQuote(amounts)};
  });
  const mixed = selected.some(item => item.category !== selected[0].category);
  const totals = entries.flatMap(({total}) => total === null ? [] : [total]);
  const difference = Math.max(...totals) - Math.min(...totals);
  return <section className="quotes">
    <h2 className="sos-h2">Compare written quotes</h2>
    <p>Use the same services for each quote. Ask about medication, visits, labs and supplies.</p>
    <p className="sos-note">Year one includes 12 monthly payments and one-time fees. Enter 0 for a waived fee. Add any separately billed care for the year once. A blank extras field leaves those costs out.</p>
    <p className="sos-note">Amounts stay on this page and never affect rankings.</p>
    <div className="quote-grid">
      {entries.map(({item, amounts, invalid, total}) =>
        <Quote key={item.slug} item={item} criteria={criteria} amounts={amounts} invalid={invalid} total={total}
          update={next => setQuotes(previous => ({...previous, [item.slug]:next}))} />
      )}
    </div>
    {entries.length > 1 && <section className="quote-summary" aria-label="First-year totals">
      <h3 className="sos-kicker">First-year totals</h3>
      <dl>{entries.map(({item, total, invalid}) =>
        <div key={item.slug}>
          <dt>{item.name}</dt>
          <dd>{total === null ? (Object.values(invalid).some(Boolean) ? "Check amount" : "Incomplete") : dollars.format(total / 100)}</dd>
        </div>
      )}</dl>
      {mixed ? <p>A pharmacy quote may cover medication alone. Compare visits and labs separately.</p>
        : <p aria-live="polite">{totals.length !== entries.length ? "Complete each quote to compare totals."
          : difference === 0 ? "The entered totals are equal."
          : dollars.format(difference / 100) + " separates the highest and lowest totals."}</p>}
      <button type="button" className="sos-btn sos-btn--ghost" onClick={() => setQuotes({})}>Clear all quotes</button>
    </section>}
  </section>;
}

type QuoteProps = ReturnType<typeof annualQuote> & {
  item: Listing;
  criteria: TrustCriterion[];
  amounts: QuoteAmounts;
  update: (next: QuoteAmounts) => void;
};

function Quote({item, criteria, amounts, invalid, total, update}: QuoteProps) {
  const field = (key: keyof QuoteAmounts, label: string) => (
    <Field label={label}>
      <input className="sos-field" inputMode="decimal" autoComplete="off" value={amounts[key]}
        aria-invalid={invalid[key]} onChange={e => update({...amounts, [key]:e.target.value})} />
    </Field>
  );
  return <fieldset className="quote">
    <legend>{item.name}</legend>
    <p className="sos-note">{item.category} · {item.jurisdictions}</p>
    <p className="sos-note">{item.referral ? "Referral link" : "Direct link"} · Link checked <time dateTime={item.checked}>{item.checked ?? "Unknown"}</time></p>
    <dl>
      {criteria.map(({key}, i) => {
        const label = {credentialVerified:"Clinician credentials", thirdPartyVerified:"Accreditation or verification", priceTransparent:"Upfront prices"}[key];
        if (!label) return null;
        const mark = item.marks[i];
        return <div key={key}><dt>{label}</dt><dd>{mark === "✓" ? "Met" : mark === "✗" ? "Not met" : "Not published"}</dd></div>;
      })}
    </dl>
    {field("monthly", "Monthly cost (USD)")}
    {field("fees", "One-time fees (USD)")}
    {field("extras", "Yearly extras (USD, optional)")}
    <output>{Object.values(invalid).some(Boolean) ? "Enter a nonnegative amount like 125.50."
      : total === null ? "Enter both monthly cost and one-time fees."
      : "Year one · " + dollars.format(total / 100)}</output>
    <button type="button" className="sos-btn sos-btn--ghost" onClick={() => update(emptyQuote)}>Clear quote</button>
  </fieldset>;
}
