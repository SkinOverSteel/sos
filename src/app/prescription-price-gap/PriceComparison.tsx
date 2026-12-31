"use client";

import { useState } from "react";
import { blankQuote, fields, labels, parseCost, priceGap, projectPrice, units,
  type PharmacyQuote, type Projection, type Payment } from "@/lib/prescription-price";

const currency = new Intl.NumberFormat("en-US", {style: "currency", currency: "USD"});
const perUnit = new Intl.NumberFormat("en-US", {style: "currency", currency: "USD", maximumFractionDigits: 6});
const money = (value: number) => currency.format(value / 100);
const initial = () => [blankQuote("Insurance"), blankQuote("Cash")];
const name = (i: number, quote: PharmacyQuote) => "Quote " + "ABC"[i] + " · " + quote.payment;

function Entry({ quote, index, update }: {
  quote: PharmacyQuote; index: number; update: (quote: PharmacyQuote) => void;
}) {
  return <fieldset>
    <legend>Quote {"ABC"[index]}</legend>
    <label>Payment
      <select value={quote.payment} autoComplete="off"
        onChange={e => update({...quote, payment: e.target.value as Payment})}>
        <option>Insurance</option><option>Cash</option>
      </select>
    </label>
    {fields.map(key => {
      const invalid = !!quote[key].trim() && parseCost(key, quote[key]) === null;
      return <label key={key}>{labels[key]}
        <input inputMode={key === "quantity" ? "numeric" : "decimal"} autoComplete="off"
          value={quote[key]} aria-invalid={invalid}
          onChange={e => update({...quote, [key]: e.target.value})} />
        {invalid && <small>{key === "quantity" ? "Enter 1 to 999999 whole units." : "Use a nonnegative price with up to two decimal places."}</small>}
      </label>;
    })}
  </fieldset>;
}

function Receipt({row, title, target}: {row: Projection; title: string; target: number}) {
  return <section className="rx-receipt">
    <h3>{title}</h3>
    <p>{row.fills} × {row.quantity} units = {row.purchased} units
      {row.purchased > target && <strong> · {row.purchased - target} beyond the target</strong>}</p>
    <dl>
      <div><dt>Medication per unit, rounded</dt><dd>{perUnit.format(row.price / 100 / row.quantity)}</dd></div>
      <div><dt>Medication · {row.fills} × {money(row.price)}</dt><dd>{money(row.medication)}</dd></div>
      <div><dt>Delivery · {row.fills} × {money(row.delivery)}</dt><dd>{money(row.shipping)}</dd></div>
      <div><dt>Subscription · 12 × {money(row.monthly)}</dt><dd>{money(row.subscription)}</dd></div>
      <div><dt>Other fees</dt><dd>{money(row.annual)}</dd></div>
      <div><dt>Year including fees</dt><dd>{money(row.total)}</dd></div>
    </dl>
  </section>;
}

function difference(value: number) {
  return value === 0 ? "the same" : money(Math.abs(value)) + (value > 0 ? " more" : " less");
}

export function PriceComparison() {
  const [quotes, setQuotes] = useState(initial);
  const [amount, setAmount] = useState("");
  const [matched, setMatched] = useState(false);
  const target = units(amount);
  const rows = quotes.map(q => projectPrice(q, target)).filter(r => r !== null);
  const missing = quotes.some(q => fields.some(k => !q[k].trim())) || !amount.trim();
  const complete = rows.length === quotes.length && target !== null;
  const change = (next: PharmacyQuote[]) => { setMatched(false); setQuotes(next); };

  return <>
    <div className="no-print">
      <h2>Use one quantity for the year</h2>
      <p>Use the annual quantity from your pharmacy in one consistent unit, such as tablets. Enter only prices and counts. Skip names, prescription numbers and personal details. Entries stay in this tab until you clear or reload.</p>
      <label>Annual units to compare
        <input inputMode="numeric" autoComplete="off" value={amount} aria-invalid={!!amount.trim() && !target}
          onChange={e => { setAmount(e.target.value); setMatched(false); }} />
        {!!amount.trim() && !target && <small>Enter 1 to 999999 whole units.</small>}
      </label>
      <p>Use one letter per quote, even at the same pharmacy. Enter what you pay for the entire fill before separate fees. Count each fee once. Enter 0 for a confirmed zero and leave unknowns blank.</p>
      <div className="rx-entries">
        {quotes.map((quote,i) => <Entry key={i} index={i} quote={quote}
          update={next => change(quotes.map((q,j) => i === j ? next : q))} />)}
      </div>
      <div className="rx-actions">
        {quotes.length === 2
          ? <button type="button" onClick={() => change([...quotes, blankQuote("Cash")])}>Add a third quote</button>
          : <button type="button" onClick={() => change(quotes.slice(0,2))}>Remove quote C</button>}
        <button type="button" onClick={() => { change(initial()); setAmount(""); }}>Clear all quotes</button>
      </div>
      <label className="rx-match"><input type="checkbox" checked={matched} disabled={!complete}
        onChange={e => setMatched(e.target.checked)} /> I confirmed the same medication, strength, form and unit of measure for every quote.</label>
      {!matched && <p role="status">{missing ? "Fill in every amount to compare. Blank fees are unconfirmed."
        : !complete ? "Check the values and sizes of the amounts entered." : "Confirm the prescription details above to compare."}</p>}
    </div>
    {matched && complete && <section aria-label="Annual comparison" className="rx-results">
      <h2>One year · {target} units</h2>
      <p>Each total uses whole fills, rounding the number of fills up. If the last one exceeds the target, ask for a price for the exact quantity. A smaller final fill could change the comparison.</p>
      <div aria-live="polite">
        {rows.flatMap((a,i) => rows.slice(i+1).map((b,j) => {
          const gap = priceGap(a,b);
          return <p key={i + "-" + j}><strong>{name(i,quotes[i])} costs {difference(gap.total)} {gap.total === 0 ? "as" : "than"} {name(i+j+1,quotes[i+j+1])} for the year.</strong>
            {" "}Medication costs {difference(gap.medication)}. Fees cost {difference(gap.fees)}.</p>;
        }))}
      </div>
      {rows.map((row,i) => <Receipt key={i} title={name(i,quotes[i])} row={row} target={target} />)}
      <button type="button" className="no-print" onClick={() => window.print()}>Print comparison / save PDF</button>
    </section>}
  </>;
}
