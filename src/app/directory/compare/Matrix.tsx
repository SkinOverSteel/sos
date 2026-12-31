"use client";

import { useSearchParams } from "next/navigation";
import { Field } from "@/components/Field";
import { useState, useSyncExternalStore } from "react";
import { annualQuote, emptyQuote, type QuoteAmounts } from "@/lib/provider-quote";
import type { RegulatorAction, TrustCriterion } from "@/lib/providers";
import { ProviderRecord } from "../ProviderRecord";

const markLabel: Record<string, string> = {"✓":"Met","–":"Not published","✗":"Not met"};

const narrow = () => window.matchMedia("screen and (max-width: 719px)");
function subscribe(update: () => void) {
  const media = narrow();
  media.addEventListener("change",update);
  return () => media.removeEventListener("change",update);
}

type Listing = {slug:string; name:string; marks:string[]; checked?:string; category:string; jurisdictions:string; referral:boolean; record?:RegulatorAction[]};

export function Matrix({listings,criteria}: {listings:Listing[]; criteria:TrustCriterion[]}) {
  const params = useSearchParams();
  const mobile = useSyncExternalStore(subscribe, () => narrow().matches, () => false);
  const selected = [...new Set(["a","b","c"].map(key => params.get(key)))]
    .map(slug => listings.find(item => item.slug === slug)).filter(item => !!item);
  if (!selected.length) return <p className="my-6"><a href="/directory">Choose up to three providers in the directory.</a></p>;

  const names = selected.map(item => item.name);
  const labels = [...criteria.map(({label,weight}) => <>{label}<small>Weight {weight}</small></>), "Link checked"];
  const values = selected.map(({marks,checked}) => [...marks,checked ?? "Unknown"]);
  const columns = mobile ? labels : names;
  const rows = mobile ? names : labels;
  return <>
  {mobile && <p className="sos-note matrix-hint">Scroll sideways for more criteria. Provider names stay on the left.</p>}
  <div className="matrix" role="region" aria-label="Provider comparison" tabIndex={0}>
    <table>
      <thead><tr><th scope="col">{mobile ? "Provider" : "Criterion"}</th>
        {columns.map((column,i) => <th scope="col" key={i}>{column}</th>)}
      </tr></thead>
      <tbody>{rows.map((row,i) => <tr key={i}>
        <th scope="row">{row}</th>
        {columns.map((_,j) => {
          const value = mobile ? values[i][j] : values[j][i];
          const label = markLabel[value];
          return <td key={j}>{label ? <span role="img" aria-label={label} title={label}>{value}</span> : value}</td>;
        })}
      </tr>)}</tbody>
    </table>
  </div>
  {selected.map(item => <ProviderRecord key={item.slug} name={item.name} record={item.record} />)}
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
  const difference = totals.length ? Math.max(...totals) - Math.min(...totals) : 0;
  const comparison = mixed ? "A pharmacy quote may cover medication alone. Compare visits and labs separately."
    : totals.length !== entries.length ? "Complete each quote to compare totals."
    : difference === 0 ? "The entered totals are equal."
    : dollars.format(difference / 100) + " separates the highest and lowest totals.";
  return <section className="quotes">
    <h2 className="sos-h2">Compare written quotes</h2>
    <p>Use the same services for each quote. Ask about medication, visits, labs and supplies.</p>
    <p className="sos-note">Year one includes 12 monthly payments and one-time fees. Enter 0 for a waived fee. Add any separately billed care for the year once. A blank extras field leaves those costs out.</p>
    <p className="sos-note">These amounts stay in this tab and never affect rankings. Printing includes the figures you enter.</p>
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
      <p aria-live="polite">{comparison}</p>
      <button type="button" className="sos-btn sos-btn--ghost" onClick={() => setQuotes({})}>Clear all quotes</button>
    </section>}
    <div className="quote-actions">
      <button type="button" className="sos-btn sos-btn--primary" onClick={() => window.print()}>Print comparison / save PDF</button>
      <p className="sos-note">Includes the providers, criteria and quote breakdown. Leave amounts blank for a worksheet.</p>
    </div>
    <div className="sos-clinician-print quote-print">
      <p className="quote-masthead">Skin Over Steel · Provider directory</p>
      <h2>First-year care comparison</h2>
      <p>Estimates from your quotes in USD. The total includes 12 monthly payments, one-time fees and any yearly extras entered.</p>
      <table>
        <thead><tr><th scope="col">Provider</th>{entries.map(({item}) =>
          <th key={item.slug} scope="col">{item.name}</th>
        )}</tr></thead>
        <tbody>
          <tr><th scope="row">Service</th>{entries.map(({item}) =>
            <td key={item.slug}>{item.category}<br />{item.jurisdictions}</td>
          )}</tr>
          <tr><th scope="row">Link checked</th>{entries.map(({item}) =>
            <td key={item.slug}>{item.checked ?? "Unknown"}<br />{item.referral ? "Referral link" : "Direct link"}</td>
          )}</tr>
          {criteria.map(({key, label}, i) => <tr key={key}><th scope="row">{label}</th>
            {entries.map(({item}) => <td key={item.slug}>{markLabel[item.marks[i]]}</td>)}
          </tr>)}
          {selected.some(item => item.record?.length) && <tr><th scope="row">Regulator record</th>{entries.map(({item}) =>
            <td key={item.slug}>{item.record?.map(({body,date}) => <div key={date}>{body}, {date}</div>) ?? "None on our listing"}</td>
          )}</tr>}
        </tbody>
        <tbody className="quote-costs">
          {(["monthly","fees","extras"] as const).map(key => <tr key={key}>
            <th scope="row">{{monthly:"Monthly cost", fees:"One-time fees", extras:"Yearly extras"}[key]}</th>
            {entries.map(({item,amounts,amountsInCents}) => {
              const amount = amountsInCents[key];
              return <td key={item.slug}>{!amounts[key].trim() ? (key === "extras" ? "Excluded" : "________")
                : amount === null ? "Check amount" : dollars.format(amount / 100)}</td>;
            })}
          </tr>)}
          <tr><th scope="row">Year one</th>{entries.map(({item,total}) =>
            <td key={item.slug}>{total === null ? "Incomplete" : dollars.format(total / 100)}</td>
          )}</tr>
        </tbody>
      </table>
      {entries.length > 1 && <p>{comparison}</p>}
      <h3>Before booking</h3>
      <p>Confirm the clinician’s license, state coverage, follow-up visits, medication, labs and cancellation fees. Dates above refer only to website links.</p>
      <div className="quote-notes">Notes</div>
    </div>
  </section>;
}

type QuoteProps = Pick<ReturnType<typeof annualQuote>, "total" | "invalid"> & {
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
        return <div key={key}><dt>{label}</dt><dd>{markLabel[mark]}</dd></div>;
      })}
    </dl>
    {field("monthly", "Monthly cost (USD)")}
    {field("fees", "One-time fees (USD)")}
    {field("extras", "Yearly extras (USD, optional)")}
    <output aria-live="polite">{Object.values(invalid).some(Boolean) ? "Enter a nonnegative amount like 125.50."
      : total === null ? "Enter both monthly cost and one-time fees."
      : "Year one · " + dollars.format(total / 100)}</output>
    <button type="button" className="sos-btn sos-btn--ghost" onClick={() => update(emptyQuote)}>Clear quote</button>
  </fieldset>;
}
