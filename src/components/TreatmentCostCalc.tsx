"use client";
import { ReadyForm } from "./ReadyForm";

import "./journal-calculator.css";

import { useEffect, useMemo, useRef, useState } from "react";
import { CostShares } from "@/components/graphics/CostShares";
import Link from "next/link";
import { ClinicianLetterhead } from "@/components/ClinicianLetterhead";
import { trackSafeEvent } from "@/lib/analytics";
import { ScenarioBanner, useScenarioPreset } from "@/components/ScenarioBanner";
import { updatePacket } from "@/lib/prep-packet";
import { PrepPacketBanner, type SaveStatus } from "@/components/PrepPacketBanner";
import { Prose } from "@/components/Prose";

/**
 * ED / TRT treatment-cost estimator. Adds up the real stack (labs, consult,
 * medication, ancillaries) across the legitimate channels and shows where the
 * markup sits. Every default is an editable starting point drawn from public
 * 2026 U.S. cash-price listings (GoodRx / SingleCare) and the ranges in
 * /learn/what-it-costs; the reader's own quotes always win.
 *
 * Client-side only; nothing entered is stored or transmitted.
 */

type Track = "ed" | "trt";
type ConsultChannel = "insurance" | "selfpay" | "telemed";
type EdDrug = "sildenafil" | "tadalafil-prn" | "tadalafil-daily";
type EdChannel = "retail" | "coupon" | "bundled";
type TrtChannel = "retail" | "coupon" | "compounding" | "clinic";

const money = (n: number) =>
  Number.isFinite(n)
    ? n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })
    : "—";

/** Per-tablet cash defaults (USD). Editable in the UI. */
const ED_TAB: Record<EdDrug, Record<EdChannel, number>> = {
  sildenafil: { retail: 4, coupon: 1, bundled: 3 },
  "tadalafil-prn": { retail: 8, coupon: 2, bundled: 6 },
  "tadalafil-daily": { retail: 3, coupon: 1, bundled: 2.5 },
};
const ED_DRUG_LABEL: Record<EdDrug, string> = {
  sildenafil: "Sildenafil (generic)",
  "tadalafil-prn": "Tadalafil 20 mg, as needed",
  "tadalafil-daily": "Tadalafil 5 mg, daily",
};
const ED_CHANNEL_LABEL: Record<EdChannel, string> = {
  retail: "Pharmacy cash price",
  coupon: "Pharmacy + discount card",
  bundled: "Telehealth-bundled per dose",
};

/**
 * Testosterone cypionate, priced per 10 mL vial. The tool counts vials filled,
 * never a dose: the member reads that number off the pharmacy record.
 */
const TRT_VIALS_PER_YEAR = "3";
const TRT_VIAL_RETAIL = 60; // retail cash, midpoint of $38–$90 listings
const TRT_VIAL_COUPON = 45; // discount-card midpoint of $30–$60
const COMPOUNDING_DISCOUNT_DEFAULT = 15; // % under retail cash via prescriber-routed compounding
const CLINIC_BUNDLE_MONTHLY = 200; // all-in telehealth TRT membership, $150–$300
const TRT_CHANNEL_LABEL: Record<TrtChannel, string> = {
  retail: "Retail pharmacy, cash",
  coupon: "Retail + discount card",
  compounding: "Prescriber-routed compounding pharmacy",
  clinic: "Clinic bundle (all-in monthly)",
};

const CONSULT_LABEL: Record<ConsultChannel, string> = {
  insurance: "Insured visit (copay)",
  selfpay: "Self-pay urologist / clinic",
  telemed: "Telemedicine subscription",
};

const price = (n: number) => n.toLocaleString("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: 4,
});

const quoteQuestions = {
  Labs: "Does each draw include all ordered tests and collection fees?",
  Consult: "How many follow-ups are included in the visit fee or subscription?",
  Medication: "What would the same strength and tablet count cost with delivery?",
  Testosterone: "Does the price cover the full year of refills and monitoring?",
  Ancillaries: "Which supplies and additional medicines are billed separately?",
};

type Line = { k: keyof typeof quoteQuestions; annual: number; note?: string };

function NumField({
  id,
  label,
  value,
  onChange,
  onBlur,
  prefix,
  suffix,
  max,
  step = "any",
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  onBlur?: () => void;
  prefix?: string;
  suffix?: string;
  max?: number;
  step?: string;
  hint?: string;
}) {
  return (
    <div>
      <label className="sos-label" htmlFor={id}>
        {label}
      </label>
      <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
        {prefix ? (
          <span className="sos-label" style={{ margin: 0, flex: "none" }}>
            {prefix}
          </span>
        ) : null}
        <input
          id={id}
          aria-describedby={hint ? id + "-hint" : undefined}
          className="sos-field"
          type="number"
          inputMode="decimal"
          min="0"
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
        />
        {suffix ? (
          <span className="sos-label" style={{ margin: 0, whiteSpace: "nowrap", flex: "none" }}>
            {suffix}
          </span>
        ) : null}
      </div>
      {hint && <p className="calculator-hint" id={id + "-hint"}>{hint}</p>}
    </div>
  );
}

function Seg<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { v: T; l: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div>
      <p className="sos-label">{label}</p>
      <div className="sos-seg" role="group" aria-label={label} style={{ flexWrap: "wrap" }}>
        {options.map((o) => (
          <button key={o.v} type="button" aria-pressed={value === o.v} onClick={() => onChange(o.v)}>
            {o.l}
          </button>
        ))}
      </div>
    </div>
  );
}

function ExportRow({ k, v }: { k: string; v: string }) {
  return (
    <tr style={{ borderBottom: "1px solid var(--sos-line)" }}>
      <td style={{ padding: "6px 0", color: "var(--sos-text-lo)" }}>{k}</td>
      <td style={{ padding: "6px 0 6px 6px", width: "44%", textAlign: "right", fontWeight: 700, color: "var(--sos-text-hi)" }}>{v}</td>
    </tr>
  );
}

const num = (s: string, d = 0) => {
  const v = parseFloat(s);
  return Number.isFinite(v) && v >= 0 ? v : d;
};

export function TreatmentCostCalc() {
  const [track, setTrack] = useState<Track>("ed");

  // Shared: labs + consult
  const [labCost, setLabCost] = useState("150");
  const [labsPerYear, setLabsPerYear] = useState("2");
  const [consult, setConsult] = useState<ConsultChannel>("selfpay");
  const [consultCost, setConsultCost] = useState("200");
  const [consultsPerYear, setConsultsPerYear] = useState("2");
  const [telemedMonthly, setTelemedMonthly] = useState("30");

  // ED
  const [drug, setDrug] = useState<EdDrug>("sildenafil");
  const [edChannel, setEdChannel] = useState<EdChannel>("coupon");
  const [dosesPerMonth, setDosesPerMonth] = useState("8");
  // null = the listed default. An empty string is a price being retyped.
  const [tabOverride, setTabOverride] = useState<string | null>(null);

  // TRT
  const [vialsPerYear, setVialsPerYear] = useState(TRT_VIALS_PER_YEAR);
  const [trtChannel, setTrtChannel] = useState<TrtChannel>("compounding");

  const [vialRetail, setVialRetail] = useState(String(TRT_VIAL_RETAIL));
  const [compDiscount, setCompDiscount] = useState(String(COMPOUNDING_DISCOUNT_DEFAULT));
  const [clinicMonthly, setClinicMonthly] = useState(String(CLINIC_BUNDLE_MONTHLY));
  const [hcg, setHcg] = useState(false);
  const [hcgMonthly, setHcgMonthly] = useState("120");
  const [ai, setAi] = useState(false);
  const [aiMonthly, setAiMonthly] = useState("12");
  const [supplies, setSupplies] = useState(true);
  const [suppliesMonthly, setSuppliesMonthly] = useState("10");

  const [pinned, setPinned] = useState<Line[] | null>(null);
  const [shown, setShown] = useState(false);
  const [stamp, setStamp] = useState("");
  const [savedToPacket, setSavedToPacket] = useState<SaveStatus>("idle");

  /** Every input back to the tool's documented defaults. */
  function resetInputs() {
    setPinned(null);
    setTrack("ed");
    setLabCost("150"); setLabsPerYear("2");
    setConsult("selfpay"); setConsultCost("200"); setConsultsPerYear("2"); setTelemedMonthly("30");
    setDrug("sildenafil"); setEdChannel("coupon"); setDosesPerMonth("8"); setTabOverride(null);
    setVialsPerYear(TRT_VIALS_PER_YEAR); setTrtChannel("compounding");
    setVialRetail(String(TRT_VIAL_RETAIL)); setCompDiscount(String(COMPOUNDING_DISCOUNT_DEFAULT));
    setClinicMonthly(String(CLINIC_BUNDLE_MONTHLY));
    setHcg(false); setHcgMonthly("120"); setAi(false); setAiMonthly("12");
    setSupplies(true); setSuppliesMonthly("10");
    setShown(false); setSavedToPacket("idle");
  }

  const scenario = useScenarioPreset("cost", (p) => {
    setTrack(p.track);
    if (p.drug) setDrug(p.drug);
    if (p.edChannel) setEdChannel(p.edChannel);
    if (p.dosesPerMonth) setDosesPerMonth(p.dosesPerMonth);
    if (p.consult) setConsult(p.consult);
    if (p.trtChannel) setTrtChannel(p.trtChannel);
  });

  useEffect(() => {
    trackSafeEvent("tool_launched", {
      tool: "treatment-cost",
      ...(scenario.active ? { scenario: scenario.active.id } : {}),
    });
  }, [scenario.active]);

  function resetAll() {
    resetInputs();
    scenario.dismiss();
  }
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const invalidDiscount = track === "trt" && trtChannel === "compounding" && num(compDiscount) > 100;
  const calc = useMemo(() => {
    const lines: Line[] = [];
    lines.push({ k: "Labs", annual: num(labCost) * num(labsPerYear), note: `${num(labsPerYear)} × ${price(num(labCost))}` });

    const consultAnnual =
      consult === "telemed" ? num(telemedMonthly) * 12 : num(consultCost) * num(consultsPerYear);
    lines.push({ k: "Consult", annual: consultAnnual, note: `${CONSULT_LABEL[consult]} · ${consult === "telemed" ? `12 × ${price(num(telemedMonthly))}` : `${num(consultsPerYear)} × ${price(num(consultCost))}`}` });

    let retailComparison: number | null = null;

    if (track === "ed") {
      const perTab = !tabOverride?.trim() ? ED_TAB[drug][edChannel] : num(tabOverride);
      lines.push({
        k: "Medication",
        annual: perTab * num(dosesPerMonth) * 12,
        note: `${ED_DRUG_LABEL[drug]} · ${ED_CHANNEL_LABEL[edChannel]} · ${num(dosesPerMonth)} per month × ${price(perTab)}/tab`,
      });
    } else {
      const vials = num(vialsPerYear);
      const retail = num(vialRetail, TRT_VIAL_RETAIL);
      retailComparison = vials * retail;
      let vialPrice = retail;
      if (trtChannel === "coupon") vialPrice = retail * (TRT_VIAL_COUPON / TRT_VIAL_RETAIL);
      if (trtChannel === "compounding") vialPrice = retail * (1 - num(compDiscount) / 100);
      if (trtChannel === "clinic") {
        lines.push({
          k: "Testosterone",
          annual: num(clinicMonthly) * 12,
          note: `${TRT_CHANNEL_LABEL.clinic} · ${money(num(clinicMonthly))}/mo, medication + monitoring bundled`,
        });
      } else {
        lines.push({
          k: "Testosterone",
          annual: vials * vialPrice,
          note: `${TRT_CHANNEL_LABEL[trtChannel]} · ${vials} vials/yr at ${price(vialPrice)}`,
        });
      }
      const anc =
        (hcg ? num(hcgMonthly) : 0) + (ai ? num(aiMonthly) : 0) + (supplies ? num(suppliesMonthly) : 0);
      if (anc > 0) lines.push({ k: "Ancillaries", annual: anc * 12 });
    }

    const total = lines.reduce((s, l) => s + l.annual, 0);
    return { lines, total, retailComparison };
  }, [
    track, labCost, labsPerYear, consult, consultCost, consultsPerYear, telemedMonthly,
    drug, edChannel, dosesPerMonth, tabOverride,
    vialsPerYear, trtChannel, vialRetail, compDiscount, clinicMonthly,
    hcg, hcgMonthly, ai, aiMonthly, supplies, suppliesMonthly,
  ]);

  function estimate() {
    setShown(true);
    setSavedToPacket("idle");
    setStamp(new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }));
    requestAnimationFrame(() => resultRef.current?.focus());
  }

  const largest = calc.lines.reduce((a, b) => a.annual >= b.annual ? a : b);
  const medLine = calc.lines.find((l) => l.k === "Testosterone");
  const savings =
    track === "trt" && calc.retailComparison !== null && medLine ? calc.retailComparison - medLine.annual : 0;


  const ancillaries = [
    { id: "hcg", on: hcg, set: setHcg, v: hcgMonthly, setV: setHcgMonthly, l: "hCG (fertility / testicular volume)", hint: "compounded, ~$80–$150/mo" },
    { id: "ai", on: ai, set: setAi, v: aiMonthly, setV: setAiMonthly, l: "Anastrozole (only if estradiol actually needs it)", hint: "generic, ~$10–$20/mo" },
    { id: "supplies", on: supplies, set: setSupplies, v: suppliesMonthly, setV: setSuppliesMonthly, l: "Syringes, needles, swabs", hint: "~$5–$15/mo" },
  ];

  return (
    <div className="journal-calculator">
      <p className="sos-note" style={{ marginBottom: "24px" }}>
        Start with <Link prefetch={false} href="/learn/what-it-costs">illustrative US costs</Link> and
        replace them with quotes. The calculation runs in your browser.
        Only “Save to Prep Packet” stores a summary here.
      </p>

      <ScenarioBanner preset={scenario.active} onReset={resetAll} />

      <div className="sos-frame">
      <div className="sos-frame__head">
        <span>Treatment cost estimator</span>
        <span>USD · cash-price market ranges</span>
      </div>
      <ReadyForm
        ref={formRef}
        className="sos-frame__body"
        onChange={() => setSavedToPacket("idle")}
        onClick={event => {
          if (event.target instanceof Element && event.target.closest(".sos-seg button")) setSavedToPacket("idle");
        }}
        onSubmit={(e) => {
          e.preventDefault();
          estimate();
        }}
      >
        <Seg<Track>
          label="What are you costing out?"
          value={track}
          onChange={(v) => {
            setPinned(null);
            setTrack(v);
            setShown(false);
          }}
          options={[
            { v: "ed", l: "ED medication" },
            { v: "trt", l: "Testosterone therapy" },
          ]}
        />

        <fieldset className="sos-fieldset">
          <legend className="sos-kicker">Labs</legend>
          <div className="calculator-fields">
            <NumField id="labCost" label="Panel cost" value={labCost} onChange={setLabCost} prefix="$" hint="androgen panel ~$75–$250" />
            <NumField id="labsPerYear" label="Panels per year" value={labsPerYear} onChange={setLabsPerYear} step="1" />
          </div>
        </fieldset>

        <fieldset className="sos-fieldset">
          <legend className="sos-kicker">Consult</legend>
          <Seg<ConsultChannel>
            label="Channel"
            value={consult}
            onChange={setConsult}
            options={[
              { v: "selfpay", l: "Self-pay visit" },
              { v: "insurance", l: "Insured copay" },
              { v: "telemed", l: "Telemed subscription" },
            ]}
          />
          {consult === "telemed" ? (
            <div style={{ marginTop: "14px" }}>
              <NumField id="telemedMonthly" label="Subscription" value={telemedMonthly} onChange={setTelemedMonthly} prefix="$" suffix="/ month" hint="$20–$133" />
            </div>
          ) : (
            <div className="calculator-fields" style={{ marginTop: "14px" }}>
              <NumField
                id="consultCost"
                label={consult === "insurance" ? "Copay per visit" : "Cost per visit"}
                value={consultCost}
                onChange={setConsultCost}
                prefix="$"
                hint={consult === "insurance" ? "$0–$150" : "$150–$350"}
              />
              <NumField id="consultsPerYear" label="Visits per year" value={consultsPerYear} onChange={setConsultsPerYear} step="1" />
            </div>
          )}
        </fieldset>

        {track === "ed" ? (
          <fieldset className="sos-fieldset">
            <legend className="sos-kicker">Medication</legend>
            <Seg<EdDrug>
              label="Drug"
              value={drug}
              onChange={(v) => {
                setDrug(v);
                setTabOverride(null);
                // A daily tablet needs 30. Undo that when switching back, unless it was edited.
                if (v === "tadalafil-daily") setDosesPerMonth("30");
                else if (drug === "tadalafil-daily" && dosesPerMonth === "30") setDosesPerMonth("8");
              }}
              options={[
                { v: "sildenafil", l: "Sildenafil" },
                { v: "tadalafil-prn", l: "Tadalafil 20 mg PRN" },
                { v: "tadalafil-daily", l: "Tadalafil 5 mg daily" },
              ]}
            />
            <div style={{ marginTop: "14px" }}>
              <Seg<EdChannel>
                label="Where you fill it"
                value={edChannel}
                onChange={(v) => {
                  setEdChannel(v);
                  setTabOverride(null);
                }}
                options={[
                  { v: "coupon", l: "Pharmacy + discount card" },
                  { v: "retail", l: "Pharmacy cash" },
                  { v: "bundled", l: "Telehealth-bundled" },
                ]}
              />
            </div>
            <div className="calculator-fields" style={{ marginTop: "14px" }}>
              <NumField
                id="tab"
                label="Price per tablet"
                value={tabOverride ?? String(ED_TAB[drug][edChannel])}
                onChange={setTabOverride}
                onBlur={() => { if (!tabOverride?.trim()) setTabOverride(null); }}
                prefix="$"
                hint="default shown; overwrite with your quote"
              />
              <NumField id="doses" label="Tablets per month" value={dosesPerMonth} onChange={setDosesPerMonth} step="1" />
            </div>
          </fieldset>
        ) : (
          <>
            <fieldset className="sos-fieldset">
              <legend className="sos-kicker">Testosterone cypionate</legend>
              <div className="calculator-fields">
                <NumField id="vialsPerYear" label="Vials filled per year" value={vialsPerYear} onChange={setVialsPerYear} hint="count them on your pharmacy record" />
                <NumField id="vialRetail" label="Retail cash, 10 mL vial" value={vialRetail} onChange={setVialRetail} onBlur={() => { if (!vialRetail.trim()) setVialRetail(String(TRT_VIAL_RETAIL)); }} prefix="$" hint="200 mg/mL · $38–$90" />
              </div>
              <div style={{ marginTop: "14px" }}>
                <Seg<TrtChannel>
                  label="Channel"
                  value={trtChannel}
                  onChange={setTrtChannel}
                  options={[
                    { v: "compounding", l: "Prescriber → compounding pharmacy" },
                    { v: "coupon", l: "Retail + discount card" },
                    { v: "retail", l: "Retail cash" },
                    { v: "clinic", l: "Clinic bundle" },
                  ]}
                />
              </div>
              {trtChannel === "compounding" && (
                <div style={{ marginTop: "14px" }}>
                  <NumField
                    id="compDiscount"
                    max={100}
                    label="Discount vs retail cash"
                    value={compDiscount}
                    onChange={setCompDiscount}
                    suffix="%"
                    step="1"
                    hint="Enter a discount between 0 and 100% from your quote."
                  />
                </div>
              )}
              {trtChannel === "clinic" && (
                <div style={{ marginTop: "14px" }}>
                  <NumField
                    id="clinicMonthly"
                    label="All-in membership"
                    value={clinicMonthly}
                    onChange={setClinicMonthly}
                    prefix="$"
                    suffix="/ month"
                    hint="$150–$300; usually includes labs + consults"
                  />
                </div>
              )}
            </fieldset>

            <fieldset className="sos-fieldset">
              <legend className="sos-kicker">Ancillaries</legend>
              <p className="sos-note" style={{ marginBottom: "12px" }}>
                Only what your prescriber has actually written. Toggle on to add a monthly line.
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {ancillaries.map((a) => (
                  <div key={a.id} style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
                    <label style={{ display: "flex", gap: "8px", alignItems: "center", flex: "1 1 240px", cursor: "pointer" }}>
                      <input type="checkbox" checked={a.on} onChange={(e) => a.set(e.target.checked)} />
                      <span className="sos-prose" style={{ fontSize: "15px" }}>{a.l}</span>
                    </label>
                    {a.on && (
                      <div style={{ flex: "0 1 220px" }}>
                        <NumField id={`${a.id}Monthly`} label="Monthly" value={a.v} onChange={a.setV} prefix="$" hint={a.hint} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </fieldset>
          </>
        )}

        <div>
          <button type="submit" className="sos-btn sos-btn--primary" style={{ border: "none", cursor: "pointer" }}>
            Estimate the year
          </button>
        </div>
      </ReadyForm>
      </div>

      {shown && !invalidDiscount && (
        <>
          <div
            ref={resultRef}
            tabIndex={-1}
            role="status"
            aria-live="polite"
            className="sos-readout"
          >
            <h2 className="sos-kicker" style={{ marginBottom: "18px" }}>
              {scenario.active ? "Example estimate" : "Your estimate"}
            </h2>

            <div className="calculator-totals">
              <div>
                <p className="sos-q-num" style={{ marginBottom: "6px" }}>
                  Per month
                </p>
                <p className="sos-readout__v sos-num">
                  {money(calc.total / 12)}
                </p>
              </div>
              <div>
                <p className="sos-q-num" style={{ marginBottom: "6px" }}>
                  Per year
                </p>
                <p className="sos-readout__v sos-num">
                  {money(calc.total)}
                </p>
              </div>
            </div>

            {track === "trt" && trtChannel === "clinic" && (calc.lines[0].annual > 0 || calc.lines[1].annual > 0) && (
              <p className="cost-caution">Check your membership. This total includes separate lab and visit charges. Set any fees covered by the bundle to zero above.</p>
            )}
            <p className="sos-note" data-testid="quote-question">
              {calc.total > 0 ? (
                <>
                  <strong>{largest.k} · {Math.round(100 * largest.annual / calc.total)}% of the annual estimate.</strong>{" "}
                  Ask about this charge first. {quoteQuestions[largest.k]}
                </>
              ) : "The entered costs add up to zero. Check that each charge is covered or waived."}{" "}
              Default prices are examples. Replace them with your own quotes.
            </p>
            <CostComparison lines={calc.lines} pinned={pinned} onPin={next => {
              setPinned(next);
              if (next) trackSafeEvent("cost_compared");
            }} />
            <button type="button" className="sos-btn sos-btn--ghost"
              onClick={() => formRef.current?.querySelector<HTMLElement>("input:not([disabled])")?.focus()}>
              Edit costs
            </button>

            <table className="sos-ledger" style={{ margin: "14px 0 18px" }}>
              <caption>Annual cost stack</caption>
              <thead>
                <tr><th scope="col">Line</th><th scope="col" className="n">Per year</th></tr>
              </thead>
              <tbody>
                {calc.lines.map((l) => (
                  <tr key={l.k}>
                    <td>{l.k}{l.note ? <span className="src"> · {l.note}</span> : null}</td>
                    <td className="n">{money(l.annual)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr><td>Total</td><td className="n">{money(calc.total)}</td></tr>
              </tfoot>
            </table>

            <p className="sos-note">
              {scenario.active
                ? "Saving replaces the previous cost estimate with a labeled example. Reset to defaults before entering your own quotes."
                : "Saving replaces the previous estimate in this browser with these monthly and yearly totals."}
            </p>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center", margin: "0 0 18px" }}>
              <button
                type="button"
                className="sos-btn sos-btn--ghost"
                onClick={() => {
                  const date = new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
                  const written = updatePacket((prev) => ({
                    ...prev,
                    costEstimate: {
                      ...(scenario.active ? { example: true } : {}),
                      mode: track === "ed" ? `ED · ${ED_DRUG_LABEL[drug]}` : "Testosterone therapy",
                      channel: track === "ed" ? ED_CHANNEL_LABEL[edChannel] : TRT_CHANNEL_LABEL[trtChannel],
                      annualTotal: Math.round(calc.total),
                      monthlyTotal: Math.round(calc.total / 12),
                      date,
                    },
                  }));
                  setSavedToPacket(written ? "saved" : "failed");
                }}
              >
                Save to Prep Packet
              </button>
              <button type="button" className="sos-btn sos-btn--ghost" onClick={resetAll}>
                Reset to defaults
              </button>
            </div>
            <PrepPacketBanner status={savedToPacket} label={scenario.active ? "Example cost saved to your Prep Packet" : "Cost estimate added to your Clinician Prep Packet"} />

            {track === "trt" && trtChannel === "compounding" && savings > 0 && (
              <Prose size="base" style={{ marginBottom: "14px" }}>
                <strong style={{ color: "var(--sos-copper)" }}>{money(savings)}/yr</strong>{" "}below
                the retail medication cost using your entered discount. Confirm the price and any additional fees with the dispensing pharmacy.
              </Prose>
            )}
            {track === "ed" && edChannel === "bundled" && (
              <Prose size="base" style={{ marginBottom: "14px" }}>
                Same generic, priced per dose. Switch the channel to &quot;pharmacy + discount
                card&quot; to see what the tablets cost without the subscription on top.
              </Prose>
            )}

            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "22px" }}>
              <Link href="/learn/what-it-costs" className="sos-btn sos-btn--primary">
                Check what the quote includes →
              </Link>
              <Link
                href={track === "trt" ? "/learn/testosterone-therapy" : "/learn/generic-pde5-value"}
                className="sos-btn sos-btn--ghost"
              >
                {track === "trt" ? "Testosterone therapy" : "Generic PDE5 value"}
              </Link>
              <Link href="/directory" className="sos-home__more">
                Compare providers
              </Link>
            </div>

            <p className="sos-note">
              An <strong style={{ color: "var(--sos-text-md)" }}>estimate</strong>{" "}built from
              public list prices and your inputs, not a quote. Prices move by pharmacy, ZIP code,
              and which generic is in stock. Cheapest is never gray-market; a licensed pharmacy
              behind the vial is part of what you are paying for.
            </p>
          </div>

          <div className="sos-clinician" style={{ marginTop: "30px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "14px" }}>
              <p className="sos-kicker" style={{ margin: 0 }}>
                For your clinician
              </p>
              <button
                type="button"
                className="sos-btn sos-btn--ghost"
                onClick={() => window.print()}
                style={{ border: "1px solid var(--sos-line)", cursor: "pointer" }}
              >
                Print / save as PDF
              </button>
            </div>
            <div className="sos-clinician-print">
              <ClinicianLetterhead title={scenario.active ? "Example only · Treatment costs" : "Treatment cost estimate"} date={stamp}>
                <p style={{ marginTop: 0 }}>
                  {scenario.active
                    ? "Hypothetical costs for discussion. Ask for an itemized quote before deciding."
                    : "Review these estimated costs and ask which services are included."}
                </p>
                <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--sos-mono)", fontSize: "13px", margin: "18px 0" }}>
                  <tbody>
                    {calc.lines.map((l) => (
                      <ExportRow key={l.k} k={l.note ? `${l.k} · ${l.note}` : l.k} v={`${money(l.annual)}/yr`} />
                    ))}
                    <ExportRow k="Total" v={`${money(calc.total)}/yr · ${money(calc.total / 12)}/mo`} />
                  </tbody>
                </table>
                {calc.total > 0 && <p><strong>Largest annual cost · {largest.k}</strong> {quoteQuestions[largest.k]}</p>}
                <p>
                  Costs are market estimates, not clinical evidence. Drug, dose and channel
                  are the prescriber&apos;s decisions.
                </p>
              </ClinicianLetterhead>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function CostComparison({ lines, pinned, onPin }: {
  lines: Line[];
  pinned: Line[] | null;
  onPin: (value: Line[] | null) => void;
}) {
  const sum = (items: Line[]) => items.reduce((total, item) => total + item.annual, 0);
  const current = sum(lines);
  const previous = pinned ? sum(pinned) : 0;
  const difference = Math.round(current * 100) - Math.round(previous * 100);
  const scale = Math.max(previous, current, 1);
  const changes = pinned ? [...new Set([...pinned, ...lines].map(line => line.k))].map(key => {
    const amount = (items: Line[]) => Math.round((items.find(line => line.k === key)?.annual ?? 0) * 100);
    return { key, cents: amount(lines) - amount(pinned) };
  }).filter(change => change.cents !== 0) : [];

  return (
    <section className="cost-compare" aria-label="Compare annual estimates">
      <h3>{pinned ? "Annual comparison" : "Share of annual cost"}</h3>
      {pinned ? (
        <>
          <p className="cost-delta">
            {difference === 0 ? "Same yearly total" : `${price(Math.abs(difference) / 100)} ${difference > 0 ? "more" : "less"} per year`}
          </p>
          {[previous, current].map((total, index) => (
            <div className="cost-bar" key={index}>
              <span>{index ? "Current" : "Pinned"}</span>
              <strong>{price(Math.round(total * 100) / 100)}</strong>
              <div aria-hidden="true"><i style={{ width: `${100 * total / scale}%` }} /></div>
            </div>
          ))}
          {changes.length > 0 && (
            <div className="estimate-change">
              <h4>Annual change by item</h4>
              {changes.map(({ key, cents }) => (
                <p key={key}><strong>{key}</strong> · {price(Math.abs(cents) / 100)} {cents > 0 ? "more" : "less"}</p>
              ))}
            </div>
          )}
          <details>
            <summary>Review pinned costs</summary>
            {pinned.map(line => (
              <p key={line.k}><strong>{line.k} · {money(line.annual)}/yr</strong> {line.note}</p>
            ))}
          </details>
        </>
      ) : current > 0 ? <CostShares lines={lines} total={current} /> : <p>No costs entered.</p>}
      <p>{pinned
        ? "Edit the amounts above to compare. Only the current estimate goes into your Prep Packet."
        : "Pin this estimate, then change a price or channel above. The comparison stays on this page only."}</p>
      <button className="sos-btn sos-btn--ghost" type="button" onClick={() => onPin(pinned ? null : lines)}>
        {pinned ? "Clear comparison" : "Pin estimate"}
      </button>
    </section>
  );
}
