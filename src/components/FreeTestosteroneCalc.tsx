"use client";
import { ReadyForm } from "./ReadyForm";

import "./journal-calculator.css";

import { useEffect, useMemo, useRef, useState } from "react";
import { FreeTInterval } from "./FreeTInterval";
import { compareFreeT, emptyInterval } from "@/lib/free-t-reference";
import Link from "next/link";
import { ClinicianLetterhead } from "@/components/ClinicianLetterhead";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { trackSafeEvent } from "@/lib/analytics";
import { ScenarioBanner, useScenarioPreset } from "@/components/ScenarioBanner";
import { PrepPacketBanner, type SaveStatus } from "@/components/PrepPacketBanner";
import { updatePacket } from "@/lib/prep-packet";
import { Prose } from "@/components/Prose";

/**
 * Free & bioavailable testosterone by the Vermeulen method (Vermeulen A, et al.
 * J Clin Endocrinol Metab. 1999). Solves the SHBG/albumin binding equilibrium
 * as a quadratic in free T. Estimates only (labs and calculators vary slightly
 * in their constants), so the readout routes toward a clinician, never a verdict.
 *
 * Everything runs client-side; only a standard calculation updates the local packet.
 */

// Association constants (L/mol) and molecular weights.
const KT = 1.0e9; // testosterone–SHBG
const KA = 3.6e4; // testosterone–albumin
const MW_ALB = 66500; // albumin, g/mol
const NGDL_PER_NMOLL = 28.84; // 1 nmol/L testosterone = 28.84 ng/dL

type TUnit = "ng/dL" | "nmol/L";
type AUnit = "g/dL" | "g/L";

function toNmolL(totalT: number, unit: TUnit): number {
  return unit === "nmol/L" ? totalT : totalT / NGDL_PER_NMOLL;
}
function albToGL(albumin: number, unit: AUnit): number {
  return unit === "g/L" ? albumin : albumin * 10;
}

type Result = {
  freeNgdl: number;
  freeNmolL: number;
  freePgml: number;
  freePct: number;
  bioNgdl: number;
  bioNmolL: number;
  bioPct: number;
};

/** All inputs already normalized: total T in nmol/L, SHBG in nmol/L, albumin g/L. */
function vermeulen(totalT_nmolL: number, shbg_nmolL: number, albumin_gL: number): Result {
  const T = totalT_nmolL * 1e-9; // mol/L
  const S = shbg_nmolL * 1e-9;
  const A = albumin_gL / MW_ALB;

  const N = 1 + KA * A;
  const a = N * KT;
  const b = N + KT * (S - T);
  const c = -T;

  const FT = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a); // mol/L free T
  const shbgBound = (KT * FT * S) / (1 + KT * FT); // mol/L bound to SHBG
  const bioT = T - shbgBound; // free + albumin-bound

  const freeNmolL = FT * 1e9;
  const bioNmolL = bioT * 1e9;
  return {
    freeNmolL,
    freeNgdl: freeNmolL * NGDL_PER_NMOLL,
    freePgml: freeNmolL * NGDL_PER_NMOLL * 10,
    freePct: (freeNmolL / totalT_nmolL) * 100,
    bioNmolL,
    bioNgdl: bioNmolL * NGDL_PER_NMOLL,
    bioPct: (bioNmolL / totalT_nmolL) * 100,
  };
}

function freePctNote(pct: number): string {
  if (pct < 1.5)
    return "A relatively small share of your testosterone is free, a pattern often driven by higher SHBG. Total T can read as reassuring while the usable fraction lags, which is exactly why free T is worth calculating.";
  const context = "Reference ranges still vary by lab and age. The percentage alone cannot tell you whether free T is low or high.";
  if (pct <= 2.5)
    return `The percentage sits within the broad typical range shown here (roughly 1.5–2.5% of total). This is a descriptive guide only. ${context}`;
  // Outside the descriptive interval, avoid labelling the gap as normal or high.
  if (pct <= 3) return context;
  return "A relatively large share is free, often seen with lower SHBG. What it means still depends on your total T and your symptoms.";
}

const today = () => new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

const fmt = (n: number, d = 1) => (Number.isFinite(n) ? n.toFixed(d) : "—");

/** One labeled row inside the clinician-summary tables. */
function ExportRow({ k, v }: { k: string; v: string }) {
  return (
    <tr style={{ borderBottom: "1px solid var(--sos-line)" }}>
      <td style={{ padding: "6px 0", color: "var(--sos-text-lo)" }}>{k}</td>
      <td style={{ padding: "6px 0", textAlign: "right", fontWeight: 700, color: "var(--sos-text-hi)" }}>
        {v}
      </td>
    </tr>
  );
}

export function FreeTestosteroneCalc() {
  const [research, setResearch] = useState(false);
  const [interval, setInterval] = useState(emptyInterval);
  // Preserve the original lab entry for calculations and the clinician copy.
  const [showTotal, setShowTotal] = useState<TUnit>("ng/dL");
  const [showAlbumin, setShowAlbumin] = useState<AUnit>("g/dL");
  const [totalT, setTotalT] = useState("");
  const [tUnit, setTUnit] = useState<TUnit>("ng/dL");
  const [shbg, setShbg] = useState("");
  const [albumin, setAlbumin] = useState("");
  const [aUnit, setAUnit] = useState<AUnit>("g/dL");
  const [pinned, setPinned] = useState<Result | null>(null);
  const [shown, setShown] = useState(false);
  // True only after the member presses Calculate: a preset is shown but never saved.
  const [saved, setSaved] = useState<SaveStatus>("idle");
  const [stamp, setStamp] = useState("");
  const resultRef = useRef<HTMLDivElement>(null);

  const scenario = useScenarioPreset("free-t", (p) => {
    setTotalT(p.totalT);
    setTUnit(p.tUnit); setShowTotal(p.tUnit);
    setShbg(p.shbg);
    setAlbumin(p.albumin);
    setAUnit("g/dL"); setShowAlbumin("g/dL");
    setShown(true);
    setSaved("idle");
  });

  const launched = useRef(false);
  useEffect(() => {
    if (launched.current) return;
    launched.current = true;
    trackSafeEvent("tool_launched", {
      tool: "free-testosterone",
      ...(scenario.active ? { scenario: scenario.active.id } : {}),
    });
  }, [scenario.active]);

  const tt = parseFloat(totalT);
  const sh = parseFloat(shbg);
  const albRaw = albumin.trim() === "" ? (aUnit === "g/dL" ? 4.3 : 43) : parseFloat(albumin);
  const valid = tt > 0 && sh > 0 && albRaw > 0;

  const result = useMemo<Result | null>(() => {
    if (!valid) return null;
    const estimate = vermeulen(toNmolL(tt, tUnit), sh, albToGL(albRaw, aUnit));
    return Object.values(estimate).every(n => Number.isFinite(n) && n > 0)
      && estimate.freePct <= estimate.bioPct && estimate.bioPct <= 100 ? estimate : null;
  }, [valid, tt, tUnit, sh, albRaw, aUnit]);

  const comparison = result && compareFreeT(result.freeNmolL, interval);
  const totalNg = tUnit === "ng/dL" ? tt : Number((tt * NGDL_PER_NMOLL).toPrecision(14));
  const displayedTotal = !totalT || showTotal === tUnit ? totalT
    : String(Number((showTotal === "ng/dL" ? totalNg : toNmolL(tt, tUnit)).toPrecision(7)));
  const displayedAlbumin = !albumin || showAlbumin === aUnit ? albumin
    : String(Number((showAlbumin === "g/L" ? albRaw * 10 : albRaw / 10).toPrecision(7)));
  const cohort = totalNg < 264 ? "Below" : totalNg > 916 ? "Above" : "Within";

  function calculate() {
    if (!valid || !result) return;
    if (research || scenario.active) {
      setShown(true);
      requestAnimationFrame(() => resultRef.current?.focus());
      return;
    }
    const dateStr = today();
    const written = updatePacket((prev) => ({
      ...prev,
      labSnapshot: {
        ...prev.labSnapshot,
        totalT: tt,
        totalTUnit: tUnit,
        shbg: sh,
        albuminAssumed: albumin.trim() === "",
        albumin: aUnit === "g/dL" ? albRaw : Number((albRaw / 10).toFixed(2)),
        freeT: result.freeNgdl,
        bioavailableT: result.bioNgdl,
        freeTPct: result.freePct,
        bioavailableTPct: result.bioPct,
        date: dateStr,
      },
    }));
    setShown(true);
    setSaved(written ? "saved" : "failed");
    trackSafeEvent("calculator_calculated", { tool: "free-testosterone" });
    setStamp(dateStr);
    requestAnimationFrame(() => resultRef.current?.focus());
  }
  function clear() {
    setPinned(null);
    setInterval(emptyInterval);
    setStamp("");
    setTotalT("");
    setTUnit("ng/dL"); setShowTotal("ng/dL");
    setShbg("");
    setAlbumin("");
    setAUnit("g/dL"); setShowAlbumin("g/dL");
    setShown(false);
    setSaved("idle");
    scenario.dismiss();
  }

  return (
    <div className="journal-calculator">
      <p className="sos-note" style={{ marginBottom: "24px" }}>
        Enter <strong>total testosterone</strong> and <strong>SHBG</strong> from the same blood draw.
        Albumin is optional. If you leave it blank, the estimate assumes 4.3 g/dL.
        Your entries stay in this browser.
      </p>

      <div className="ft-mode sos-seg" role="group" aria-label="Calculator mode">
        {[false, true].map(beta => (
          <button key={String(beta)} type="button" aria-pressed={beta === research}
            onClick={() => { if (research !== beta) { clear(); setResearch(beta); } }}>
            {beta ? "Research · Beta" : "My labs"}
          </button>
        ))}
      </div>
      <p className="calculator-hint" style={{ marginBottom: 16 }}>Switching modes clears the form. Saved packet values stay on this device.</p>
      {research && (
        <section className="ft-panel">
          <p className="sos-kicker">Lab rat · hypothetical only</p>
          <p>You’re the researcher. The model is the lab rat. Change one input at a time and watch the estimates update. Nothing here goes into your packet.</p>
          <p className="sos-note">Compare two fictional samples with identical SHBG and albumin. The higher example explores levels above the study interval. Neither is a treatment target.</p>
          <div className="ft-examples">
            {[531, 2000].map(value => (
              <button type="button" key={value} className="sos-btn sos-btn--ghost" onClick={() => {
                setTotalT(String(value)); setTUnit("ng/dL"); setShowTotal("ng/dL"); setShbg("30");
                setAlbumin("4.3"); setAUnit("g/dL"); setShowAlbumin("g/dL"); setShown(true);
              }}>{value} ng/dL</button>
            ))}
          </div>
        </section>
      )}

      <ScenarioBanner preset={scenario.active} onReset={clear} />

      <div className="sos-frame">
      <div className="sos-frame__head">
        <span>Free T · bioavailable T</span>
        <span>Vermeulen 1999 · local only</span>
      </div>
      <ReadyForm
        className="sos-frame__body"
        autoComplete="off"
        onChange={() => { setSaved("idle"); setStamp(""); }}
        onSubmit={(e) => {
          e.preventDefault();
          calculate();
        }}
      >
        {/* Total testosterone */}
        <div>
          <label className="sos-label" htmlFor="totalT">
            Total testosterone
          </label>
          <div style={{ display: "flex", gap: "10px" }}>
            <input
              id="totalT"
              className="sos-field"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              placeholder={showTotal === "ng/dL" ? "e.g. 600" : "e.g. 20.8"}
              value={displayedTotal}
              onChange={(e) => { setTUnit(showTotal); setTotalT(e.target.value); }}
            />
            <div className="sos-seg" role="group" aria-label="Total testosterone units">
              {(["ng/dL", "nmol/L"] as TUnit[]).map((u) => (
                <button
                  key={u}
                  type="button"
                  aria-pressed={showTotal === u}
                  onClick={() => setShowTotal(u)}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* SHBG */}
        <div>
          <label className="sos-label" htmlFor="shbg">
            SHBG
          </label>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <input
              id="shbg"
              className="sos-field"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              placeholder="e.g. 30"
              value={shbg}
              onChange={(e) => setShbg(e.target.value)}
            />
            <span
              className="sos-label"
              style={{ margin: 0, whiteSpace: "nowrap", flex: "none" }}
            >
              nmol/L
            </span>
          </div>
        </div>

        {/* Albumin (optional) */}
        <div>
          <label className="sos-label" htmlFor="albumin">
            Albumin <span style={{ color: "var(--sos-text-lo)" }}>· optional</span>
          </label>
          <div style={{ display: "flex", gap: "10px" }}>
            <input
              id="albumin"
              className="sos-field"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              placeholder={showAlbumin === "g/dL" ? "default 4.3" : "default 43"}
              value={displayedAlbumin}
              onChange={(e) => { setAUnit(showAlbumin); setAlbumin(e.target.value); }}
            />
            <div className="sos-seg" role="group" aria-label="Albumin units">
              {(["g/dL", "g/L"] as AUnit[]).map((u) => (
                <button
                  key={u}
                  type="button"
                  aria-pressed={showAlbumin === u}
                  onClick={() => setShowAlbumin(u)}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="calculator-hint">Switching units converts the displayed values. Calculations and the clinician sheet use your original entries.</p>
        <FreeTInterval interval={interval} change={setInterval} />
        {scenario.active ? (
          <p className="sos-note">
            Example values stay out of your Prep Packet, even if you edit them.
            Clear the example before entering your own labs.
          </p>
        ) : !research && (
          <p className="sos-note">
            Calculating saves the lab values, estimates, and date in this
            browser’s <a href="/prep-packet">Clinician Prep Packet</a>. You can clear
            the saved values there. Reference limits stay on this page.
          </p>
        )}
        <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
          <button
            type="submit"
            className="sos-btn sos-btn--primary"
            disabled={!result}
          >
            {research ? "View model result" : scenario.active ? "View example result" : "Calculate free T"}
          </button>
          {valid && !result && <span role="alert">Cannot estimate these values. Check the numbers and units.</span>}
          {!valid && (
            <span className="sos-q-num">{totalT && !(tt > 0) ? "Total testosterone must be greater than zero."
              : shbg && !(sh > 0) ? "SHBG must be greater than zero."
              : albumin && !(albRaw > 0) ? "Albumin must be positive or blank."
              : !totalT && !shbg ? "Enter total testosterone and SHBG"
              : !totalT ? "Enter total testosterone" : "Enter SHBG"}</span>
          )}
        </div>
      </ReadyForm>
      </div>

      {(shown || research) && result && (
        <>
        <div
          ref={resultRef}
          tabIndex={-1}
          role="status"
          aria-live="polite"
          className="sos-readout"
        >
          <h2 className="sos-kicker" style={{ marginBottom: "18px" }}>
            {research ? "Hypothetical result · Research beta" : scenario.active ? "Example result" : "Your result"}
          </h2>

          <div className="calculator-totals ft-totals">
            <div>
              <p className="sos-q-num" style={{ marginBottom: "6px" }}>
                Free testosterone
              </p>
              <p className="sos-readout__v sos-num">
                {fmt(result.freeNgdl)}
                <span className="sos-unit"> ng/dL</span>
              </p>
              <p className="sos-note" style={{ marginTop: "4px" }}>
                {fmt(result.freeNmolL, 2)} nmol/L · {fmt(result.freePgml, 0)} pg/mL · {fmt(result.freeNmolL * 1000, 0)} pmol/L ·{" "}
                <strong style={{ color: "var(--sos-copper)" }}>
                  {fmt(result.freePct, 1)}% of total
                </strong>
              </p>
            </div>

            <div>
              <p className="sos-q-num" style={{ marginBottom: "6px" }}>
                Bioavailable testosterone
              </p>
              <p className="sos-readout__v sos-num">
                {fmt(result.bioNgdl, 0)}
                <span className="sos-unit"> ng/dL</span>
              </p>
              <p className="sos-note" style={{ marginTop: "4px" }}>
                {fmt(result.bioNmolL, 1)} nmol/L · {fmt(result.bioPct, 0)}% of total
              </p>
            </div>
          </div>

          {!research && !scenario.active && saved === "idle" && (
            <p className="calculator-hint">Live preview. Select Calculate free T again to update your saved packet.</p>
          )}
          <div className="calc-actions">
            <button type="button" className="sos-btn sos-btn--ghost" aria-pressed={Boolean(pinned)}
              onClick={() => {
                if (!pinned) trackSafeEvent("estimate_pinned", { tool: "free-testosterone" });
                setPinned(pinned ? null : result);
              }}>
              {pinned ? "Clear comparison" : "Pin result"}
            </button>
            <button type="button" className="sos-btn sos-btn--ghost"
              onClick={() => document.getElementById("totalT")?.focus()}>Edit inputs</button>
          </div>
          {pinned && (
            <section className="estimate-change" aria-label="Compare testosterone estimates">
              <h3>What changed</h3>
              <p>Change an input above. The pinned estimate stays on this page only.</p>
              <table>
                <thead><tr><th>ng/dL</th><th>Pinned</th><th>Current</th></tr></thead>
                <tbody>
                  <tr><th scope="row">Free</th><td>{fmt(pinned.freeNgdl)}</td><td>{fmt(result.freeNgdl)}</td></tr>
                  <tr><th scope="row">Bioavailable</th><td>{fmt(pinned.bioNgdl)}</td><td>{fmt(result.bioNgdl)}</td></tr>
                </tbody>
              </table>
            </section>
          )}
          <figure className="ft-panel ft-binding">
            <figcaption>Estimated shares of total testosterone</figcaption>
            <div className="binding-total" aria-hidden="true">
              <i style={{ width: result.freePct + "%" }} />
              <i style={{ width: (result.bioPct - result.freePct) + "%" }} />
              <i style={{ width: (100 - result.bioPct) + "%" }} />
            </div>
            {[
              ["Free", result.freePct],
              ["Albumin-bound", result.bioPct - result.freePct],
              ["SHBG-bound", 100 - result.bioPct],
            ].map(([label, pct]) => (
              <div key={label}>
                <span>{label}</span>
                <strong>{Number(pct) > 0 && Number(pct) < 0.05 ? "<0.1" : fmt(Number(pct), 1)}%</strong>

              </div>
            ))}
            <p className="sos-note">The Vermeulen model estimates these shares from your inputs. Free and albumin-bound testosterone together make up the bioavailable estimate. Rounding may affect the sum.</p>
          </figure>

          <div className="ft-comparison" data-status={comparison?.status}>
            <p className="sos-kicker">Calculated free T</p>
            {comparison ? (
              <>
                <strong>{comparison.text}</strong>
                <div className="ft-scale" aria-hidden="true"><i style={{ left: comparison.position + "%" }} /></div>
                <div className="ft-limits" aria-hidden="true">
                  <span>{interval.low}</span><span>{interval.high}</span>
                </div>
                <small>The band shows your entered limits in {interval.unit}. {comparison.clipped && "The result is beyond the scale, so the marker stops at the edge. "}Comparison uses the estimate before display rounding.</small>
              </>
            ) : <p>Unclassified. Enter and confirm a matching range to compare. Use the same calculation method and units.</p>}
          </div>
          <Prose className="fraction-context">
            {research || cohort !== "Within"
              ? "The free percentage describes the share unbound. Two samples with the same percentage can have very different free concentrations."
              : freePctNote(Number(fmt(result.freePct, 1)))}
          </Prose>
          <p className="sos-note">
            Higher SHBG generally lowers the free fraction. Albumin binds testosterone more loosely. This estimate uses {albumin ? "the entered albumin" : "assumed albumin of 4.3 g/dL"}.
          </p>
          <p className="sos-note">
            The percentage tells you how much of your total is unbound. The range
            compares concentrations. Ask your clinician, “Does my lab use this
            method, and do my symptoms and the timing of the draw warrant a repeat test?”
          </p>
          <div className="ft-panel">
            <p className="sos-kicker">Total T · population context</p>
            <strong>{cohort} the study interval for total T</strong>
            <p className="sos-note">The middle 95% of healthy, nonobese men aged 19–39 in <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5460736/" rel="noreferrer" target="_blank">Travison et al.</a> had total T of 264–916 ng/dL. This describes that group only. It cannot define a personal target or establish safety.</p>
            {(research || totalNg > 916) && <p className="sos-note">Replacement therapy and anabolic steroid use can produce values above this interval. Extreme values make this estimate less certain. The model cannot predict other steroids’ effects, anabolic response or safe doses. Review unexpected results, units and blood draw timing relative to treatment with your clinician before changing therapy.</p>}
          </div>

          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "22px" }}>
            <Link prefetch={false} href="/learn/read-your-labs" className="sos-btn sos-btn--primary">
              Read your labs →
            </Link>
            <Link prefetch={false} href="/learn/testosterone-therapy" className="sos-home__more">
              Testosterone therapy
            </Link>
            <Link prefetch={false} href="/tools/appointment-sheet" className="sos-home__more">
              Prepare for a visit
            </Link>
          </div>

          <PrepPacketBanner logBaseline
            status={saved}
            label="Lab snapshot added to your Clinician Prep Packet"
          />

          <p className="sos-note" style={{ marginBottom: "16px", marginTop: "16px" }}>
            An <strong style={{ color: "var(--sos-text-md)" }}>estimate</strong>{" "}
            by the Vermeulen method, not a diagnosis, and not a substitute for your lab&apos;s
            own reference range.
            Whether a number is &quot;low&quot; depends on your total T, your symptoms, and your
            clinician&apos;s read. Bring it to that conversation.
          </p>

          <button
            type="button"
            className="sos-btn sos-btn--ghost"
            onClick={clear}
            style={{ border: "1px solid var(--sos-line)", cursor: "pointer" }}
          >
            {scenario.active ? "Clear example and enter my labs" : "Clear"}
          </button>
        </div>

        {!research && <div className="sos-clinician" style={{ marginTop: "30px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
              marginBottom: "14px",
            }}
          >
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
            <ClinicianLetterhead title={scenario.active ? "Example only · Free testosterone" : "Free-testosterone estimate"} date={`Calculated ${stamp || today()}`} grades={["established"]}>
              <p style={{ marginTop: 0 }}>
                {scenario.active
                  ? "Hypothetical values for discussion. These are not patient lab results."
                  : "Estimated from lab values using the Vermeulen method. Review the result alongside symptoms and the lab’s reference range."}
              </p>
              <div className="lab-report-columns">
                <div>
                  <p className="sos-letterhead__legend-title" style={{ margin: "0 0 8px" }}>
                    Inputs
                  </p>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--sos-mono)", fontSize: "13px" }}>
                    <tbody>
                      <ExportRow k="Total testosterone" v={`${totalT} ${tUnit}`} />
                      <ExportRow k="SHBG" v={`${shbg} nmol/L`} />
                      <ExportRow
                        k="Albumin"
                        v={
                          albumin.trim() === ""
                            ? `${aUnit === "g/dL" ? "4.3 g/dL" : "43 g/L"} (assumed)`
                            : `${albumin} ${aUnit}`
                        }
                      />
                    </tbody>
                  </table>
                </div>
                <div>
                  <p className="sos-letterhead__legend-title" style={{ margin: "0 0 8px" }}>
                    Estimate (Vermeulen)
                  </p>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--sos-mono)", fontSize: "13px" }}>
                    <tbody>
                      <ExportRow k="Free testosterone" v={`${fmt(result.freeNgdl)} ng/dL · ${fmt(result.freeNmolL * 1000, 0)} pmol/L`} />
                      <ExportRow k="Free fraction" v={`${fmt(result.freePct, 1)}% of total`} />
                      <ExportRow k="Bioavailable T" v={`${fmt(result.bioNgdl, 0)} ng/dL · ${fmt(result.bioNmolL, 1)} nmol/L`} />
                    </tbody>
                  </table>
                </div>
              </div>
              <p><strong>Blood draw</strong> · Date and time: ______________________ (copy from the lab report)</p>
              <p><strong>For discussion</strong> · Would the draw timing{!albumin.trim() && " or assumed albumin"} affect how you interpret this estimate?</p>
              {comparison && <p>Free T · {comparison.text} · user-supplied Vermeulen interval</p>}
              <p className="calc-report-evidence">
                <EvidenceBadge grade="established" />
                <span>
                  The Vermeulen calculation is a validated estimate of free
                  testosterone when equilibrium dialysis isn&apos;t available.
                </span>
              </p>
            </ClinicianLetterhead>
          </div>
        </div>}
        </>
      )}
    </div>
  );
}
