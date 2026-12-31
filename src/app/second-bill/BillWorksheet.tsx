"use client";

import { useState } from "react";
import { cents } from "@/lib/provider-quote";
import { blankBill, fields, labels, reconcile } from "@/lib/second-bill";

const usd = new Intl.NumberFormat("en-US", {style:"currency", currency:"USD"});
const money = (n: number) => usd.format(n / 100);

export function BillWorksheet() {
  const [bill, setBill] = useState(blankBill);
  const [matched, setMatched] = useState(false);
  const result = reconcile(bill, matched);
  const complete = fields.every(key => cents(bill[key]) !== null);
  return <section aria-label="Bill worksheet">
    <h2>Match one processed claim</h2>
    <p>Check the patient, provider, service date and services on both documents. If a claim is pending, denied or being reprocessed, or a bill combines claims, ask for a breakdown before comparing. For direct pay without an EOB, compare your itemized bill with your written estimate.</p>
    <p>Use your share before personal payments. Count only payments for this claim, once each, including any copay. Enter the provider’s current balance as printed. Enter 0 for a confirmed zero.</p>
    <p className="no-print">Amounts in USD only. Leave out names, claim numbers and medical details. Entries stay in this tab until you clear or reload.</p>
    {fields.map(key => {
      const value = cents(bill[key]);
      const invalid = !!bill[key].trim() && value === null;
      return <div key={key}>
        <label className="no-print">{labels[key]}
          <input inputMode="decimal" autoComplete="off" value={bill[key]} aria-invalid={invalid}
            onChange={e => { setBill({...bill,[key]:e.target.value}); setMatched(false); }} />
          {invalid && <small>Use a nonnegative dollar amount with up to two decimal places.</small>}
        </label>
        <p className="bill-paper">{labels[key]} · {value === null ? "____________" : money(value)}</p>
      </div>;
    })}
    <label className="no-print"><input type="checkbox" checked={matched} disabled={!complete}
      onChange={e => setMatched(e.target.checked)} /> These amounts belong to the same processed claim.</label>
    <div role="status">
      {!result ? <p>{complete ? "Confirm the claim match to compare." : "Match the claim and confirm all three amounts before comparing."}</p> :
        result.kind === "check" ? <p><strong>Check the payment history.</strong> Your payments exceed the EOB share by {money(result.excess)}. “Can you trace each payment and check whether any credit was applied elsewhere?”</p> :
        <>
          <p><strong>Share after payments · {money(result.remaining)}</strong></p>
          {result.difference === 0 ? <p>The figures match. Check that you recognize each service on the statement.</p> :
            <p>The bill is <strong>{money(Math.abs(result.difference))} {result.difference > 0 ? "higher" : "lower"}</strong> than the share after payments. Ask the billing office, “{result.difference > 0
              ? "Can you show me where my payments and the plan’s adjustments appear?"
              : "Is there a credit, adjustment or separate statement for the difference?"}”</p>}
        </>}
    </div>
    <p>This checks the arithmetic only. Confirm the balance and any deadlines with the billing office.</p>
    <div className="rx-actions no-print">
      <button type="button" onClick={() => window.print()}>Print worksheet and questions</button>
      <button type="button" onClick={() => { setBill(blankBill); setMatched(false); }}>Clear amounts</button>
    </div>
  </section>;
}
