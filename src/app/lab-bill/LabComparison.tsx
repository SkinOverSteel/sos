"use client";

import { useState } from "react";
import { compareLabs, newLabQuote, reviewLab, type LabQuote } from "@/lib/lab-bill";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const money = (value: number) => usd.format(value / 100);
const initial = () => [newLabQuote(0), newLabQuote(1)];
const letter = (i: number) => "ABC"[i];
const describe = (delta: number) => delta === 0 ? "the same" :
  money(Math.abs(delta)) + (delta < 0 ? " less" : " more");

function Entry({ quote, index, update }: {
  quote: LabQuote; index: number; update: (next: LabQuote) => void;
}) {
  return <fieldset>
    <legend>Quote {letter(index)}</legend>
    <label>Location
      <select value={quote.site} autoComplete="off" onChange={e => update({...quote, site:e.target.value})}>
        <option>Hospital</option><option>Independent lab</option><option>Office</option><option>Other site</option>
      </select>
    </label>
    <label>Payment
      <select value={quote.payment} autoComplete="off" onChange={e => update({...quote, payment:e.target.value})}>
        <option>Insurance</option><option>Direct pay</option>
      </select>
    </label>
    {reviewLab(quote).lines.map(({key, label, invalid, included}) =>
      <div className="lab-charge" key={key}>
        <label>{label}
          <input autoComplete="off" inputMode="decimal" disabled={included} aria-invalid={invalid}
            value={quote.costs[key]}
            onChange={e => update({...quote, costs:{...quote.costs, [key]:e.target.value}})} />
          {invalid && <small>Enter a nonnegative dollar amount with up to two decimal places.</small>}
        </label>
        {key !== "tests" && <label className="lab-included">
          <input type="checkbox" checked={included} aria-label={label + " included"}
            onChange={e => update({...quote, costs:{...quote.costs, [key]:""},
              included:{...quote.included, [key]:e.target.checked}})} /> Included in test price
        </label>}
      </div>)}
  </fieldset>;
}

export function LabComparison() {
  const [quotes,setQuotes] = useState(initial);
  const [matched,setMatched] = useState(false);
  const rows = quotes.map(reviewLab);
  const complete = rows.every(row => row.total !== null);
  const started = quotes.some(q => Object.values(q.costs).some(v => v.trim()) || Object.values(q.included).some(Boolean));
  const pairs = compareLabs(quotes,matched);
  const change = (next: LabQuote[]) => { setMatched(false); setQuotes(next); };

  return <>
    <div className="no-print">
      <button type="button" onClick={() => window.print()}>{started ? "Print with estimates" : "Print checklist"}</button>
      <h2>One order, different prices</h2>
      <p>Enter your estimated out-of-pocket cost in USD for one round of testing. A hospital or an independent lab can go in any column. Choose direct pay to compare a cash quote, even at the same location.</p>
      <p>Count a bundle once under the tests. Mark included fees below it. Enter 0 for a confirmed zero and leave unknown amounts blank. Checking “Included” clears the separate charge.</p>
      <p>Use amounts only. Keep names, codes and results off this page. Entries stay in this tab until cleared or reloaded.</p>
      <div className="rx-entries">
        {quotes.map((quote,i) => <Entry key={i} index={i} quote={quote}
          update={next => change(quotes.map((old,j) => i === j ? next : old))} />)}
      </div>
      <div className="rx-actions">
        {quotes.length === 2 ?
          <button type="button" onClick={() => change([...quotes,newLabQuote(2)])}>Add a third quote</button> :
          <button type="button" onClick={() => change(quotes.slice(0,2))}>Remove quote C</button>}
        <button type="button" onClick={() => change(initial())}>Clear all quotes</button>
      </div>
      <label className="lab-match"><input type="checkbox" checked={matched} disabled={!complete}
        onChange={e => setMatched(e.target.checked)} /> I checked that every quote covers the same ordered tests, number of draws and follow-up services.</label>
    </div>
    {started && <section aria-label="Lab estimates" className="lab-estimates">
      <h2>What you could owe</h2>
      <p>Estimates for one order. The test price includes any bundled fees. Compare totals when a service is bundled in only one quote. Confirm any additional testing and who will bill you.</p>
      <div role="status">
        {!complete ? <p>Confirm the missing amounts before comparing.</p> :
          !matched ? <p>Confirm the same order and services before comparing.</p> :
          pairs.map(({first,second,difference,changes}) =>
            <div key={first + "-" + second} className="lab-pair">
              <strong>Quote {letter(first)} costs {describe(difference)} {difference === 0 ? "as" : "than"} quote {letter(second)}.</strong>
              {changes.length > 0 && <p>{changes.map(line => line.label + " · " +
                (line.bundled ? "bundled in one quote" : describe(line.difference))).join(" / ")}</p>}
            </div>)}
      </div>
      {rows.map(({lines,total},i) => <section className="rx-receipt" key={i}>
        <h3>{letter(i)} · {quotes[i].site} · {quotes[i].payment}</h3>
        <dl>
          {lines.map(line => <div key={line.key}>
            <dt>{line.label}</dt><dd>{line.included ? "Included" : line.invalid ? "Check amount" :
              line.amount === null ? "Unconfirmed" : money(line.amount)}</dd>
          </div>)}
          <div><dt>Estimated total</dt><dd>{total === null ? "Incomplete" : money(total)}</dd></div>
        </dl>
      </section>)}
      <button className="no-print" type="button" onClick={() => window.print()}>Print checklist and estimates</button>
    </section>}
  </>;
}
