"use client";

import { useSearchParams } from "next/navigation";
import { Field } from "@/components/Field";
import { useState, useSyncExternalStore } from "react";
import { Commitment, PrimaryCare, blankEstimate } from "./Commitment";
import { CostTimeline } from "./CostTimeline";
import { projectQuote, compareQuotes, bookingQuestions, emptyQuote, reviewQuote, type Charge, type QuoteDraft, type QuoteAmounts } from "@/lib/provider-quote";
import type { RegulatorAction, TrustCriterion } from "@/lib/providers";
import { ProviderRecord } from "../ProviderRecord";

const markLabel: Record<string, string> = {"✓":"Met","–":"Not published","✗":"Not met"};

const narrow = () => window.matchMedia("screen and (max-width: 719px)");
function subscribe(update: () => void) {
  const media = narrow();
  media.addEventListener("change",update);
  return () => media.removeEventListener("change",update);
}

type Listing = {clinic:boolean; slug:string; name:string; marks:string[]; checked?:string; category:string; jurisdictions:string; referral:boolean; record?:RegulatorAction[]};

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

type Review = ReturnType<typeof reviewQuote>;

function equivalents(yearly: number) {
  return dollars.format(yearly / 1200) + " avg/mo · " + dollars.format(yearly / 100) + "/yr";
}

function describeLine({ charge, yearly, invalid }: Review["lines"][number]) {
  if (yearly !== null) return equivalents(yearly);
  if (charge.basis === "included") return "Included in base";
  if (charge.basis === "excluded") return "Excluded from total";
  if (charge.basis === "unknown") return "Unconfirmed";
  return invalid ? "Check amount" : "Amount missing";
}

function coverage({ total, gaps }: Review) {
  if (!gaps.length) return "All entered charges counted";
  return (total === null ? "" : "Partial · ") + gaps.join(" · ");
}

function QuoteDifferences({ analysis }: { analysis: ReturnType<typeof compareQuotes> }) {
  if (analysis.notice) return <p>{analysis.notice}</p>;
  return <>{analysis.pairs.map(({ key, from, to, gap, changes, partial }) => (
    <section className="quote-difference" key={key}>
      <h3>{gap === 0
        ? `${to} and ${from} have the same first-year subtotal.`
        : `${to}’s first-year subtotal is ${dollars.format(gap / 100)} lower than ${from}’s.`}</h3>
      {partial && <p className="sos-note">Partial comparison. Unconfirmed or excluded costs could change the result.</p>}
      {changes.length > 0 && <>
        <p>Change in entered charges from {from} to {to}</p>
        <ul>
          {changes.map(change => <li key={change.label}>
            <span>{change.label}</span>
            <strong>{change.cents > 0 ? "+" : "−"}{dollars.format(Math.abs(change.cents) / 100)}</strong>
          </li>)}
        </ul>
      </>}
      {gap > 0 && <p className="quote-break-even">
        <strong>Break-even</strong> · An extra {dollars.format(gap / 100)} in the first year
        {gap % 12 === 0 && <> ({dollars.format(gap / 1200)} a month)</>} for {to} would make the entered totals equal if the other quote stayed unchanged.
      </p>}
    </section>
  ))}</>;
}

function QuoteComparison({selected, criteria}: {selected: Listing[]; criteria: TrustCriterion[]}) {
  const [quotes, setQuotes] = useState<Record<string, QuoteDraft>>({});
  const [estimate, setEstimate] = useState(blankEstimate);
  const clinics = selected.every(item => item.clinic);
  const entries = selected.map(item => {
    const amounts: QuoteDraft = quotes[item.slug] ?? emptyQuote;
    const review = reviewQuote(amounts);
    const unpublished = criteria.filter((_, i) => item.marks[i] === "–").map(c => c.key);
    const questions = amounts.questions ?? bookingQuestions(review, unpublished);
    return { item, amounts, review, questions, ...review };
  });
  const analysis = compareQuotes(entries);
  const comparison = <QuoteDifferences analysis={analysis} />;
  const rows = entries.map(projectQuote).filter(row => row !== null);
  const showTimeline = !analysis.notice && rows.length === entries.length;
  return <section className="quotes">
    <h2 className="sos-h2">Compare written quotes</h2>
    <p>Use the same services for each quote. Ask about medication, visits, labs and supplies.</p>
    <p className="sos-note">Start with 12 monthly payments and any one-time fees. Enter 0 for a waived fee. Add extras as one yearly figure or itemize them. Monthly averages spread the first year’s cost over 12 months.</p>
    <p className="sos-note">Amounts and questions stay in this tab and never affect rankings. Reloading or clearing a quote resets its entries and edits.</p>
    {clinics && <PrimaryCare estimate={estimate} rows={showTimeline ? rows : []} update={setEstimate} />}
    <div className="quote-grid">
      {entries.map(({item, amounts, review, questions}) =>
        <Quote key={item.slug} item={item} criteria={criteria} amounts={amounts} review={review} questions={questions}
          update={next => {
            if (next === emptyQuote && selected.length === 1) setEstimate(blankEstimate);
            else if (next.monthly !== amounts.monthly || next.fees !== amounts.fees ||
              next.extras !== amounts.extras || next.itemized !== amounts.itemized || next.charges !== amounts.charges)
              setEstimate(previous => ({...previous, matched: false}));
            setQuotes(previous => ({...previous, [item.slug]:next}));
          }} />
      )}
    </div>
    {entries.length > 1 && <section className="quote-summary" aria-label="First-year totals">
      <h3 className="sos-kicker">First-year totals</h3>
      {entries.map(({item, total, invalid, review}) =>
        <div key={item.slug}>
          <dl><div><dt>{item.name}</dt>
          <dd>{total === null ? (Object.values(invalid).some(Boolean) ? "Check amount" : "Incomplete") : dollars.format(total / 100)}</dd></div></dl>
          <p className="quote-detail">
            {total !== null && <span>{dollars.format(total / 1200)} avg/mo · </span>}
            {coverage(review)}
          </p>
        </div>
      )}
      <div aria-live="polite">{comparison}</div>
      <button type="button" className="sos-btn sos-btn--ghost" onClick={() => { setQuotes({}); setEstimate(blankEstimate); }}>Clear all quotes</button>
    </section>}
    {showTimeline && <CostTimeline rows={rows} />}
    <div className="quote-actions">
      <button type="button" className="sos-btn sos-btn--primary" onClick={() => window.print()}>Print comparison / save PDF</button>
      <p className="sos-note">Includes the providers, criteria, active costs, terms, available projections and questions below each quote. Review your edits before printing.</p>
    </div>
    <div className="sos-clinician-print quote-print">
      <p className="quote-masthead">Skin Over Steel · Provider directory</p>
      <h2>Care cost comparison</h2>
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
              return <td key={item.slug}>{key === "extras" && amounts.itemized ? "See items below" : !amounts[key].trim() ? (key === "extras" ? "Unconfirmed" : "________")
                : amount === null ? "Check amount" : dollars.format(amount / 100)}</td>;
            })}
          </tr>)}
          {entries.find(entry => entry.lines.length)?.lines.map(({service}, index) =>
            <tr key={service}><th scope="row">{service}</th>{entries.map(({item, lines}) =>
              <td key={item.slug}>{lines[index] ? describeLine(lines[index]) : "Not itemized"}</td>
            )}</tr>
          )}
          <tr><th scope="row">Coverage</th>{entries.map(({item, review}) =>
            <td key={item.slug}>{coverage(review)}</td>
          )}</tr>
          <tr><th scope="row">Monthly average</th>{entries.map(({item, total}) =>
            <td key={item.slug}>{total === null ? "Incomplete" : dollars.format(total / 1200)}</td>
          )}</tr>
          <tr><th scope="row">Year one</th>{entries.map(({item,total}) =>
            <td key={item.slug}>{total === null ? "Incomplete" : dollars.format(total / 100)}</td>
          )}</tr>
        </tbody>
      </table>
      {entries.length > 1 && comparison}
      {showTimeline && <CostTimeline rows={rows} print />}
      {clinics && <PrimaryCare estimate={estimate} rows={showTimeline ? rows : []} />}
      {entries.map(entry => <Commitment key={entry.item.slug} name={entry.item.name}
        terms={entry.amounts.terms} row={projectQuote(entry)} />)}
      <h3>Before booking</h3>
      <p>Confirm the clinician’s license, state coverage, follow-up visits, medication, labs and cancellation fees. Dates above refer only to website links.</p>
      {entries.map(({ item, questions }) => questions.trim() && (
        <section key={item.slug} className="booking-print">
          <h3>{item.name}</h3>
          {questions.split("\n").filter(line => line.trim()).map((line, i) => <p key={i}>□ {line}</p>)}
        </section>
      ))}
      <div className="quote-notes">Notes</div>
    </div>
  </section>;
}

type QuoteProps = {
  review: Review;
  questions: string;
  item: Listing;
  criteria: TrustCriterion[];
  amounts: QuoteDraft;
  update: (next: QuoteDraft) => void;
};

function Quote({item, criteria, amounts, review, questions, update}: QuoteProps) {
  const { invalid, total, lines } = review;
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
    <label className="itemize-toggle">
      <input type="checkbox" checked={!!amounts.itemized}
        onChange={e => update({...amounts, itemized: e.target.checked})} />
      Itemize extras
    </label>
    {amounts.itemized ? <>
      <p className="sos-note">These items replace the yearly extras figure. Mark anything already in the base price as included. Leave out costs you won’t pay.</p>
      {lines.map(line => {
        const { service, charge, billed } = line;
        const change = (patch: Partial<Charge>) => update({
          ...amounts, charges: {...amounts.charges, [service]: {...charge, ...patch}},
        });
        return <div className="service-charge" key={service}>
          <Field label={service}>
            <select className="sos-field" value={charge.basis}
              onChange={e => change({basis: e.target.value as Charge["basis"]})}>
              <option value="unknown">Unconfirmed</option>
              <option value="included">Included in base</option>
              <option value="monthly">Billed monthly</option>
              <option value="yearly">Yearly amount</option>
              <option value="excluded">Exclude from total</option>
            </select>
          </Field>
          {billed && <Field label={service + (charge.basis === "monthly" ? " per month" : " per year") + " (USD)"}>
            <input className="sos-field" inputMode="decimal" autoComplete="off" value={charge.amount}
              aria-invalid={line.invalid} onChange={e => change({amount: e.target.value})} />
          </Field>}
          {billed && <p className="sos-note">{describeLine(line)}</p>}
        </div>;
      })}
    </> : <>
      {field("extras", "Yearly extras (USD, optional)")}
      <p className="sos-note">Leave blank if unknown. Enter 0 if there are no extra charges.</p>
    </>}
    <output aria-live="polite">{Object.values(invalid).some(Boolean) ? "Enter a nonnegative amount like 125.50."
      : total === null ? "Enter both monthly cost and one-time fees."
      : "Year one · " + dollars.format(total / 100)}</output>
    <p className="quote-detail">
      {total !== null && <span>{dollars.format(total / 1200)} avg/mo · </span>}
      {coverage(review)}
    </p>
    <Commitment name={item.name} row={projectQuote({item, review})} terms={amounts.terms}
      update={terms => update({...amounts, terms})} />
    <details className="booking-questions">
      <summary>Questions before booking</summary>
      <p className="sos-note">{amounts.questions === undefined
        ? "Suggestions follow missing costs and unpublished criteria. Edit one question per line to keep your own list."
        : "Your edits replace suggestions until you reset this list."}</p>
      <Field label={"Questions for " + item.name}>
        <textarea className="sos-field" autoComplete="off" rows={6} value={questions}
          onChange={e => update({...amounts, questions: e.target.value})} />
      </Field>
      {amounts.questions !== undefined && <button className="sos-btn sos-btn--ghost" type="button"
        onClick={() => update({...amounts, questions: undefined})}>Reset suggestions</button>}
    </details>
    <button type="button" className="sos-btn sos-btn--ghost" onClick={() => update(emptyQuote)}>Clear quote</button>
  </fieldset>;
}
