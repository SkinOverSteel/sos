import { Field } from "@/components/Field";
import { cents, leavingCosts, type Projection, type Terms } from "@/lib/provider-quote";
import "./commitment.css";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const money = (value: number) => usd.format(value / 100);

type Estimate = { amount: string; matched: boolean };
export const blankEstimate: Estimate = { amount: "", matched: false };

export function PrimaryCare({ estimate, rows, update }: {
  estimate: Estimate;
  rows: Projection[];
  update?: (next: Estimate) => void;
}) {
  const amount = cents(estimate.amount);
  const invalid = !!estimate.amount.trim() && amount === null;
  const complete = rows.length > 0 && rows.every(row => !row.gaps.length);
  return <section className={"care-baseline" + (update ? " no-print" : "")}>
    <h3>Start with the office that knows you</h3>
    <p>“Which parts of this care could we handle here? Could we use my recent results? What would need a referral? Can I pay per visit without a membership?”</p>
    <p>Ask for a year’s estimate including visits, lab work, medication and supplies. If you use insurance, check the office, lab and pharmacy with your plan and ask what you’d pay toward your deductible. If you pay directly, ask for written prices.</p>
    {update && <p><a href="/healthcare-navigation" target="_blank" rel="noopener noreferrer">The Healthcare Navigation Playbook</a> opens in a new tab so your quotes stay here.</p>}
    {update ? <details>
      <summary>Compare a primary care estimate</summary>
      <Field label="Primary care · first year out of pocket (USD)">
        <input className="sos-field" autoComplete="off" inputMode="decimal" value={estimate.amount}
          aria-invalid={invalid} onChange={e => update({ amount: e.target.value, matched: false })} />
      </Field>
      {invalid && <p role="alert">Enter a nonnegative dollar amount with up to two decimal places.</p>}
      <label><input type="checkbox" disabled={!complete || amount === null} checked={estimate.matched}
        onChange={e => update({...estimate, matched: e.target.checked})} /> I checked that all quotes cover the same services and frequency at my out-of-pocket prices.</label>
      {!complete && <p>Complete each quote and confirm all extras before comparing.</p>}
      <button type="button" className="sos-btn sos-btn--ghost" onClick={() => update(blankEstimate)}>Clear estimate</button>
    </details> : amount !== null && <p>Primary care estimate · {money(amount)} for year one</p>}
    {estimate.matched && complete && amount !== null && <div aria-live="polite">
      {rows.map(row => {
        const difference = amount - row.totals[12];
        return <p key={row.slug}>Primary care at {money(amount)} for year one {difference === 0
          ? "matches " : "is " + money(Math.abs(difference)) + (difference < 0 ? " less than " : " more than ")}
          {row.name} at {money(row.totals[12])}.</p>;
      })}
    </div>}
  </section>;
}

const choices = {
  none: "No renewal, minimum, notice or exit fee",
  monthly: "Monthly renewal after any minimum term",
  other: "Fixed term, other renewal or variable fees",
};
const labels = {
  minimum: "Minimum paid term (months)",
  notice: "Notice (full billing months)",
  fee: "Flat fee on cancellation (USD)",
};

export function Commitment({ name, row, terms = {}, update }: {
  name: string;
  row: Projection | null;
  terms?: Terms;
  update?: (next: Terms) => void;
}) {
  const result = leavingCosts(row, terms);
  const { renewal } = terms;
  const content = <>
    {update && <p>Choose “No commitment” only if there’s no renewal, minimum, notice period or exit fee. For a fixed term or variable fee, choose “Other terms”.</p>}
    {update ? <Field label="Renewal terms">
      <select className="sos-field" value={renewal ?? ""} autoComplete="off"
        onChange={e => update({renewal: (e.target.value || undefined) as Terms["renewal"]})}>
        <option value="">Unconfirmed</option>
        <option value="none">No commitment</option>
        <option value="monthly">Renews monthly</option>
        <option value="other">Other terms</option>
      </select>
    </Field> : <p>{renewal ? choices[renewal] : "Renewal unconfirmed"}</p>}
    {renewal === "monthly" && <>
      <p>Use whole months from 0 to 36. Enter 0 only when confirmed. For notice in days or a fee that varies, choose the fixed term or other option.</p>
      {(["minimum","notice","fee"] as const).map(key => {
        const invalid = !!terms[key]?.trim() && result[key] === null;
        return update ? <div key={key}>
          <Field label={labels[key]}>
            <input className="sos-field" autoComplete="off" inputMode={key === "fee" ? "decimal" : "numeric"}
              value={terms[key] ?? ""} aria-invalid={invalid}
              onChange={e => update({...terms, [key]: e.target.value})} />
          </Field>
          {invalid && <p role="alert">{key === "fee" ? "Check the dollar amount." : "Enter 0 to 36 whole months."}</p>}
        </div> : <p key={key}>{labels[key]} · {result[key] === null ? "Unconfirmed" : key === "fee" ? money(result[key]) : result[key]}</p>;
      })}
    </>}
    {!!result.questions.length && <><strong>Ask {name}</strong>
      <ul>{result.questions.map(q => <li key={q}>{q}</li>)}</ul></>}
    {(renewal === "monthly" || renewal === "none") && !row && <p>Check the quote amounts to see exit costs.</p>}
    {!!result.scenarios.length && <>
      <p>Assumes notice at month’s end, with notice and minimum term overlapping. All charges continue through the last billed month at unchanged prices. Yearly extras are spread evenly. Confirm billing dates, refunds and the final amount in writing.</p>
      {!!row?.gaps.length && <p><strong>Partial estimate</strong> · {row.gaps.join(" · ")}</p>}
      <dl aria-live="polite">{result.scenarios.map(({month,end,total,extra}) =>
        <div key={month}><dt>{renewal === "none" ? "Stop" : "Give notice"} after month {month}</dt>
          <dd>{total === null || extra === null ? "Outside estimate range" :
            <>Billed through month {end} · {money(extra)} extra · <strong>{money(total)} total</strong></>}</dd>
        </div>)}</dl>
    </>}
  </>;
  return update ? <details className="exit-terms">
    <summary>What if I leave?</summary>{content}
  </details> : <section className="exit-terms"><h3>{name} · Leaving care</h3>{content}</section>;
}
