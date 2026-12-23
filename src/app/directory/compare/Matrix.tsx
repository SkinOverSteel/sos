"use client";

import { useSearchParams } from "next/navigation";
import { Field } from "@/components/Field";
import { useState, useSyncExternalStore } from "react";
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
  <section className="quotes">
    <h2 className="sos-h2">Compare written quotes</h2>
    <p>Use the same services for each quote. Ask about medication, visits, labs and supplies. A pharmacy price may cover medication alone.</p>
    <p className="sos-note">Year one includes 12 monthly payments plus one-time fees. Enter 0 for a waived fee. These amounts stay on this page and never affect rankings.</p>
    <div className="quote-grid">
      {selected.map(item => <Quote key={item.slug} item={item} criteria={criteria} />)}
    </div>
  </section>
  </>;
}

const dollars = new Intl.NumberFormat("en-US", {style:"currency", currency:"USD"});

function cents(value: string) {
  if (!/^\d+(?:\.\d{1,2})?$/.test(value)) return null;
  const amount = Math.round(Number(value) * 100);
  return Number.isSafeInteger(amount * 13) ? amount : null;
}

function Quote({item, criteria}: {item: Listing; criteria: TrustCriterion[]}) {
  const [monthly, setMonthly] = useState("");
  const [fees, setFees] = useState("");
  const recurring = cents(monthly);
  const once = cents(fees);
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
    <Field label="Monthly cost (USD)">
      <input className="sos-field" inputMode="decimal" autoComplete="off" value={monthly} onChange={e => setMonthly(e.target.value)} />
    </Field>
    <Field label="One-time fees (USD)">
      <input className="sos-field" inputMode="decimal" autoComplete="off" value={fees} onChange={e => setFees(e.target.value)} />
    </Field>
    <output>{(monthly && recurring === null) || (fees && once === null)
      ? "Enter a nonnegative amount like 125.50."
      : recurring === null || once === null ? "Enter both amounts for a total."
      : "Year one · " + dollars.format((recurring * 12 + once) / 100)}</output>
    <button type="button" className="sos-btn sos-btn--ghost" onClick={() => {setFees(""); setMonthly("");}}>Clear quote</button>
  </fieldset>;
}
