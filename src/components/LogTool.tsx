"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { LogDashboard, summarize, VisitSnapshot } from "./LogDashboard";
import { BaselineReview, LogGuide } from "./LogGuide";
import { LogTimeline } from "./VisitTimeline";
import { ClinicianLetterhead } from "@/components/ClinicianLetterhead";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { Field } from "@/components/Field";
import { LogTrend, type TrendPoint } from "@/components/LogTrend";
import {
  CONFIDENCE_ANCHORS,
  FIRMNESS_ANCHORS,
  INTERVENTIONS,
  LOG_STORAGE_KEY,
  OUTCOME_LABELS,
  formatDate,
  newId,
  newLog,
  parseImport,
  todayIso,
  weekOf,
  type CheckIn,
  type Intervention,
  type InterventionCategory,
  type Log,
  type OutcomeResult,
} from "@/lib/log";
import { checkpointsIcs, trtCheckpoints } from "@/lib/labs";
import { localLogRepo } from "@/lib/log-repo/local";

/**
 * The Log, phase one. Everything here is local: React state mirrored to
 * localStorage through LocalLogRepo (src/lib/log-repo/local.ts), no network.
 * See src/lib/log.ts for the model and the rules.
 *
 * Instrument voice throughout: terse labels, a factual readout, no confetti
 * and no guilt. The member's own words go in the free-text fields; we never
 * suggest a dose, a titration, or a product.
 */

const CATEGORY_ORDER: InterventionCategory[] = [
  "pde5",
  "trt",
  "injection",
  "shockwave",
  "lifestyle",
  "psych",
  "other-rx",
  "unsupervised",
];

const ghostBtn = { border: "1px solid var(--sos-line)", cursor: "pointer" } as const;

function Section({
  num,
  title,
  done,
  children,
}: {
  num: string;
  title: string;
  done?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="sos-frame sos-frame--pad sos-log-section" tabIndex={-1} id={`log-step-${num}`} aria-labelledby={`log-title-${num}`}>
      <div className="sos-log-section-head">
        <h2 id={`log-title-${num}`}>
          <span aria-hidden="true">{num.padStart(2, "0")}</span>
          {title}
        </h2>
        {done && <span className="sos-log-recorded">Recorded</span>}
      </div>
      {children}
    </section>
  );
}

function Scale({
  label,
  value,
  anchors,
  onChange,
}: {
  label: string;
  value: number;
  anchors: string[];
  onChange: (v: number) => void;
}) {
  return (
    <div style={{ marginBottom: "16px" }}>
      <span className="sos-label">{label}</span>
      <div className="sos-seg" role="group" aria-label={label}>
        {anchors.map((a, i) => (
          <button
            key={a}
            type="button"
            aria-pressed={value === i + 1}
            title={a}
            onClick={() => onChange(i + 1)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <p className="sos-note" style={{ marginTop: "6px", fontSize: "13px" }}>
        {value ? `${value} · ${anchors[value - 1]}` : "1 to 5, the SHIM's own anchors."}
      </p>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <tr style={{ borderBottom: "1px solid var(--sos-line)" }}>
      <td style={{ padding: "6px 0", color: "var(--sos-text-lo)", verticalAlign: "top" }}>{k}</td>
      <td
        style={{
          padding: "6px 0 6px 16px",
          textAlign: "right",
          fontWeight: 700,
          color: "var(--sos-text-hi)",
          whiteSpace: "pre-wrap",
        }}
      >
        {v}
      </td>
    </tr>
  );
}

function shimOrNull(s: string): number | null {
  if (s.trim() === "") return null;
  const n = Number(s);
  return Number.isInteger(n) && n >= 5 && n <= 25 ? n : null;
}

/** Holds the digits as typed. "1" on the way to "18" isn't a score yet, so the Log stores nothing until it is. */
function ScoreField({ label, hint, value, onChange }: {
  label: string; hint: string; value: number | null; onChange: (v: number | null) => void;
}) {
  const [draft, setDraft] = useState("");
  const [left, setLeft] = useState(false);
  const shown = shimOrNull(draft) === value ? draft : String(value ?? "");
  const invalid = left && shown !== "" && value === null;
  return (
    <Field label={label} hint={invalid ? <span role="alert">Not saved. Enter a whole number from 5 to 25.</span> : hint}>
      <input
        className="sos-field"
        type="number"
        min={5}
        max={25}
        inputMode="numeric"
        aria-invalid={invalid || undefined}
        value={shown}
        onChange={(e) => {
          setLeft(false);
          setDraft(e.target.value);
          onChange(shimOrNull(e.target.value));
        }}
        onBlur={() => setLeft(true)}
      />
    </Field>
  );
}

/** What the record is called, so a gray-market or lifestyle entry never reads as a prescription. */
function regimenWording(category: InterventionCategory) {
  if (category === "unsupervised") return {
    name: "What it was sold as.",
    label: "What you’ve taken",
    hint: "In your own words, so a clinician knows what you were exposed to. The Log can’t say whether it is safe.",
    row: "Taken without a prescription",
    intro: "one unsupervised trial: baseline, what the patient reports taking",
  };
  if (["shockwave", "lifestyle", "psych"].includes(category)) return {
    name: "What you or your clinician call it.",
    label: "Plan",
    hint: "The plan as you agreed it, in your own words.",
    row: "Plan",
    intro: "one trial: baseline, the plan followed",
  };
  return {
    name: "As your prescriber named it.",
    label: "Regimen",
    hint: "Exactly as written on your prescription or handout.",
    row: "Regimen (as prescribed)",
    intro: "one supervised trial: baseline, the prescribed intervention",
  };
}

const noop = () => () => {};
const isClient = () => typeof window !== "undefined";

function downloadCopy(contents: string, name: string) {
  const url = URL.createObjectURL(new Blob([contents], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export function LogTool({ vault = false }: { vault?: boolean } = {}) {
  // Server render and the hydration pass both show the placeholder; the first
  // client render after hydration reads the browser's copy. No effect needed.
  const ready = useSyncExternalStore(noop, () => true, () => false);
  // Parse the very same snapshot used to check for intervening writes.
  const [snapshot, setSnapshot] = useState(() => isClient() ? localLogRepo.readRaw() : null);
  const [log, setLog] = useState<Log | null>(() => snapshot ? parseImport(snapshot) : null);
  const [changed, setChanged] = useState(false);
  const [deleteFailed, setDeleteFailed] = useState(false);
  const [stamp] = useState(() =>
    isClient()
      ? new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
      : "",
  );
  const [saved, setSaved] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [importError, setImportError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function checkCopy(event: StorageEvent) {
      if (event.key !== LOG_STORAGE_KEY && event.key !== null) return;
      setChanged(localLogRepo.readRaw() !== snapshot);
    }
    window.addEventListener("storage", checkCopy);
    return () => window.removeEventListener("storage", checkCopy);
  }, [snapshot]);

  // Also compare immediately before a write in case the storage event
  // hasn't arrived yet. An older tab can still download its own draft.
  function canWrite() {
    const current = localLogRepo.readRaw();
    const conflict = current !== undefined && current !== (snapshot ?? null);
    setChanged(conflict);
    return current !== undefined && !conflict;
  }

  function commit(next: Log) {
    const result = canWrite() ? localLogRepo.save(next) : { log: next, saved: false };
    if (result.saved) setSnapshot(JSON.stringify(result.log));
    setLog(result.log);
    setSaved(result.saved);
  }

  // Drafts for the add-a-check-in form.
  const [days, setDays] = useState(30);
  const [includeLabs, setIncludeLabs] = useState(false);
  const [ciDate, setCiDate] = useState("");
  const [ciFirm, setCiFirm] = useState(0);
  const [ciConf, setCiConf] = useState(0);
  const [ciSide, setCiSide] = useState("");
  const [ciNotes, setCiNotes] = useState("");

  function deleteCopy() {
    if (canWrite()) {
      localLogRepo.clear();
      if (localLogRepo.readRaw() === null) {
        setSnapshot(null);
        setLog(null);
        setIncludeLabs(false);
        setDays(30);
        setCiDate("");
        setCiFirm(0);
        setCiConf(0);
        setCiSide("");
        setCiNotes("");
        setImportError("");
        setConfirmDelete(false);
        setDeleteFailed(false);
        return;
      }
    }
    setDeleteFailed(true);
    setConfirmDelete(false);
  }

  if (!ready) {
    return (
      <p className="sos-q-num" aria-live="polite">
        Loading your log from this browser…
      </p>
    );
  }

  const deleteActions = confirmDelete ? (
    <>
      <button type="button" className="sos-btn sos-btn--ghost"
        style={{ ...ghostBtn, color: "var(--sos-emergency)" }} onClick={deleteCopy}>
        Yes, delete it
      </button>
      <button type="button" className="sos-btn sos-btn--ghost" style={ghostBtn}
        onClick={() => setConfirmDelete(false)}>Keep it</button>
    </>
  ) : (
    <button type="button" className="sos-btn sos-btn--ghost" style={ghostBtn}
      onClick={() => setConfirmDelete(true)}>Delete log</button>
  );
  const warning = changed ? (
    <ErrorState tone="storage" as="div">
      The saved Log changed or was removed in another tab. This tab cannot overwrite it.
      {log && " Download a backup to keep this version before reloading."}{" "}
      <button type="button" className="underline" onClick={() => window.location.reload()}>Reload saved Log</button>
    </ErrorState>
  ) : deleteFailed ? (
    <ErrorState tone="storage">Deletion could not be verified. Check browser storage before trying again.</ErrorState>
  ) : null;

  if (!log && changed) return warning;

  if (!log && typeof snapshot === "string") {
    return <EmptyState className="sos-log-empty" title="This Log could not be read"
      alert={warning}
      actions={<div className="sos-log-actions">
        <button className="sos-btn sos-btn--primary" type="button"
          onClick={() => downloadCopy(snapshot, "sos-log-unreadable-" + todayIso() + ".json")}>
          Download original file
        </button>
        {deleteActions}
      </div>}>
      <p>Your browser still holds the original file. Keep a private copy before deleting it to start over or restore a backup.</p>
    </EmptyState>;
  }

  if (!log) {
    function start(patch: Partial<Log["baseline"]> = {}) {
      const blank = newLog();
      commit({ ...blank, baseline: { ...blank.baseline, ...patch } });
      requestAnimationFrame(() => document.getElementById("log-step-1")?.focus());
    }
    return (
      <>
      <EmptyState
        className="sos-log-empty"
        title="Start your log"
        actions={
          <div className="sos-log-actions">
            <button
              type="button"
              className="sos-btn sos-btn--primary"
              style={{ border: "none", cursor: "pointer" }}
              onClick={() => start()}
            >
              Start a log
            </button>
            <button
              type="button"
              style={{ background: "none", border: 0, color: "inherit", textDecoration: "underline", cursor: "pointer" }}
              onClick={() => fileRef.current?.click()}
            >
              Restore from backup
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              hidden
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const parsed = parseImport(await f.text());
                if (parsed) {
                  setImportError("");
                  commit(parsed);
                } else {
                  setImportError("That file isn't a Skin Over Steel log backup.");
                }
                e.target.value = "";
              }}
            />
          </div>
        }
        alert={
          importError ? (
            <ErrorState tone="note" className="sos-note">
              {importError}
            </ErrorState>
          ) : null
        }
      />
      <BaselineReview copy={start} />
      </>
    );
  }

  const iv = log.intervention;
  const info = iv ? INTERVENTIONS[iv.category] : null;
  const wording = regimenWording(iv?.category ?? "other-rx");
  const checkpoints = iv?.category === "trt" ? trtCheckpoints(iv.started, todayIso()) : [];
  const summary = summarize(log, days, todayIso(), checkpoints);
  const stage = log.outcome ? "Closed" : iv ? "Active" : "Baseline";
  const sorted = [...log.checkins].sort((a, b) => a.date.localeCompare(b.date));
  const trend = (pick: (c: CheckIn) => number): TrendPoint[] =>
    sorted.map((c) => ({ id: c.id, week: weekOf(log, c.date), value: pick(c), date: c.date }));
  const trendBlock =
    sorted.length >= 2 ? (
      <div className="log-trends">
        <LogTrend
          title="Hard enough for penetration"
          points={trend((c) => c.firmness)}
          anchors={[FIRMNESS_ANCHORS[0], FIRMNESS_ANCHORS[4]]}
        />
        <LogTrend
          title="Confidence"
          points={trend((c) => c.confidence)}
          anchors={[CONFIDENCE_ANCHORS[0], CONFIDENCE_ANCHORS[4]]}
        />
      </div>
    ) : null;
  const futureCheckin = ciDate > todayIso();
  const canAddCheckin = Boolean(iv && ciFirm && ciConf && !futureCheckin);

  function setBaseline(patch: Partial<Log["baseline"]>) {
    commit({ ...log!, baseline: { ...log!.baseline, ...patch } });
  }

  function setIntervention(patch: Partial<Intervention>) {
    const base: Intervention = iv ?? {
      category: "pde5",
      name: "",
      regimen: "",
      prescriber: "",
      started: todayIso(),
    };
    commit({ ...log!, intervention: { ...base, ...patch } });
  }

  function addCheckin() {
    if (!canAddCheckin) return;
    const ci: CheckIn = {
      id: newId(),
      date: ciDate || todayIso(),
      firmness: ciFirm,
      confidence: ciConf,
      sideEffects: ciSide.trim(),
      notes: ciNotes.trim(),
    };
    commit({ ...log!, checkins: [...log!.checkins, ci] });
    setCiDate("");
    setCiFirm(0);
    setCiConf(0);
    setCiSide("");
    setCiNotes("");
  }

  function removeCheckin(id: string) {
    commit({ ...log!, checkins: log!.checkins.filter((c) => c.id !== id) });
  }

  function setOutcome(patch: Partial<NonNullable<Log["outcome"]>>) {
    const base = log!.outcome ?? {
      date: todayIso(),
      result: "unchanged" as OutcomeResult,
      shim: null,
      summary: "",
    };
    commit({ ...log!, outcome: { ...base, ...patch } });
  }

  function download() {
    downloadCopy(JSON.stringify(log, null, 2), `sos-log-${todayIso()}.json`);
  }

  function downloadCalendar() {
    if (!iv?.started) return;
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    const ics = checkpointsIcs(iv.started, stamp, newId());
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "lab-checks.ics";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="sos-log-status">
        <p className="sos-q-num" aria-live="polite">
          Stage · <strong>{stage}</strong>
          {" · "}
          {log.checkins.length} check-in{log.checkins.length === 1 ? "" : "s"}
          {saved && !changed && " · saved in this browser"}
        </p>
        <div className="sos-log-actions">
          <button type="button" className="sos-btn sos-btn--ghost" style={ghostBtn} onClick={download}>
            Download backup
          </button>
          {vault && saved && !changed && (
            <Link href="/vault/import" className="sos-btn sos-btn--ghost" style={ghostBtn}>
              Save to Vault
            </Link>
          )}
          {!changed && deleteActions}
        </div>
      </div>

      {warning}
      {!saved && !changed && (
        <ErrorState tone="storage">
          This browser couldn&apos;t save your changes. Download a backup before closing or reloading this page.
        </ErrorState>
      )}
      <LogGuide log={log} sorted={sorted} />
      <LogDashboard summary={summary} today={todayIso()} readings={log.labHistory ?? []}
        changeDays={setDays} includeLabs={includeLabs} onInclude={setIncludeLabs}
        save={labHistory => {
          setIncludeLabs(false);
          commit({ ...log, labHistory });
        }} />
      <nav className="sos-log-steps" aria-label="Log sections">
        <a href="#log-step-1">Baseline</a>
        <a href="#log-step-2">Intervention</a>
        <a href="#log-step-3">Weekly check-in</a>
        <a href="#log-step-4">Outcome</a>
      </nav>

      {/* 1 · baseline */}
      <Section num="1" title="Baseline" done={Boolean(log.baseline.notes || log.baseline.shim)}>
        <p className="sos-note" style={{ marginBottom: "16px" }}>
          Where you started, before anything changed. A number beats an
          adjective: take{" "}
          <Link href="/tools/erectile-function-score">the SHIM self-check</Link> and
          record the score.
        </p>
        <BaselineReview baseline={log.baseline} copy={setBaseline} />
        <div style={{ display: "grid", gap: "0 16px", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
          <Field label="Date">
            <input
              className="sos-field"
              type="date"
              value={log.baseline.date}
              onChange={(e) => setBaseline({ date: e.target.value })}
            />
          </Field>
          <ScoreField label="SHIM score (5–25)" hint="Leave blank if you haven't taken it."
            value={log.baseline.shim} onChange={(shim) => setBaseline({ shim })} />
        </div>
        <Field
          label="Notes"
          hint="Labs you already have, how long this has been going on, what you've tried. Your words; this goes on the clinician page."
        >
          <textarea
            className="sos-field"
            rows={4}
            value={log.baseline.notes}
            onChange={(e) => setBaseline({ notes: e.target.value })}
          />
        </Field>
      </Section>

      {/* 2 · intervention */}
      <Section num="2" title="Intervention" done={Boolean(iv?.name)}>
        <p className="sos-note" style={{ marginBottom: "16px" }}>
          What you and your prescriber chose. Record the regimen exactly as it
          was written for you. The Log never suggests one.
        </p>
        <Field label="Category">
          <select
            className="sos-field"
            value={iv?.category ?? ""}
            onChange={(e) => setIntervention({ category: e.target.value as InterventionCategory })}
          >
            <option value="" disabled>
              Choose one
            </option>
            {CATEGORY_ORDER.map((c) => (
              <option key={c} value={c}>
                {INTERVENTIONS[c].label}
              </option>
            ))}
          </select>
        </Field>

        {info && (
          <div
            className="sos-card sos-card--deep"
            style={{
              marginBottom: "18px",
              borderLeft: `3px solid ${
                info.grade === "high-risk" ? "var(--sos-emergency)" : "var(--sos-copper)"
              }`,
            }}
          >
            <p style={{ display: "flex", alignItems: "center", gap: "10px", margin: "0 0 8px" }}>
              <EvidenceBadge grade={info.grade} />
              <span className="sos-q-num">evidence for this category</span>
            </p>
            <p className="sos-note" style={{ marginBottom: "8px" }}>
              {info.note} <Link href={info.learn}>Read the article.</Link>
            </p>
            {iv?.category === "injection" && (
              <p className="sos-note" style={{ color: "var(--sos-text-md)" }}>
                Go to the ER now for an erection lasting four hours or longer or severe pain sooner. Keep{" "}
                <Link href="/support">the priapism clock</Link> where you can
                find it.
              </p>
            )}
            {iv?.category === "unsupervised" && (
              <p className="sos-note" style={{ color: "var(--sos-text-md)" }}>
                Logging this honestly is the right move, and so is telling a
                clinician. <Link href="/learn/product-forms">Know what you&apos;re
                holding</Link>, and if anything goes wrong,{" "}
                <Link href="/support">get support now</Link>.
              </p>
            )}
          </div>
        )}

        {iv && (
          <>
            <div style={{ display: "grid", gap: "0 16px", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
              <Field label="Name" hint={wording.name}>
                <input
                  className="sos-field"
                  type="text"
                  value={iv.name}
                  onChange={(e) => setIntervention({ name: e.target.value })}
                />
              </Field>
              <Field label="Started">
                <input
                  className="sos-field"
                  type="date"
                  value={iv.started}
                  onChange={(e) => setIntervention({ started: e.target.value })}
                />
              </Field>
            </div>
            <Field label={wording.label} hint={wording.hint}>
              <input
                className="sos-field"
                type="text"
                value={iv.regimen}
                onChange={(e) => setIntervention({ regimen: e.target.value })}
              />
            </Field>
            <Field
              label="Prescriber / clinic"
              hint={
                iv.category === "unsupervised"
                  ? "None, by definition. Leave blank."
                  : "Who prescribes and monitors it. Name or clinic is enough."
              }
            >
              <input
                className="sos-field"
                type="text"
                value={iv.prescriber}
                onChange={(e) => setIntervention({ prescriber: e.target.value })}
              />
            </Field>
          </>
        )}

        {iv?.category === "trt" && checkpoints.length > 0 && (
          <div className="sos-card sos-card--deep sos-checkpoints-card" style={{ marginTop: "6px" }}>
            <p className="sos-kicker" style={{ marginBottom: "6px" }}>
              Monitoring checkpoints
            </p>
            <p className="sos-note" style={{ marginBottom: "12px" }}>
              Dated from the day you started. Your prescriber&apos;s schedule
              comes first; if theirs differs, follow theirs.
            </p>
            <ol className="sos-checkpoints">
              {checkpoints.map((c) => (
                <li key={c.what} data-state={c.state}>
                  <span className="sos-checkpoints__dates">
                    {formatDate(c.from)} to {formatDate(c.to)}
                    {c.state === "open" ? " · window open now" : c.state === "past" ? " · passed" : ""}
                  </span>
                  <span className="sos-checkpoints__what">{c.what}</span>
                </li>
              ))}
            </ol>
            <p className="sos-note" style={{ marginBottom: "14px" }}>
              Intervals from the Endocrine Society guideline (2018).{" "}
              <Link href="/labs#on-therapy">What each draw is for</Link>.
            </p>
            <button type="button" className="sos-btn sos-btn--ghost" style={ghostBtn} onClick={downloadCalendar}>
              Save these dates
            </button>
            <p className="sos-note" style={{ marginTop: "10px", fontSize: "13px" }}>
              The Log doesn&apos;t send reminders. This makes a calendar file
              on this device for you to open in your own calendar. Each entry
              is titled &quot;Lab check&quot; or &quot;Follow-up visit&quot;
              only; the detail is in its notes.
            </p>
          </div>
        )}
      </Section>

      {/* 3 · weekly check-ins */}
      <Section num="3" title="Weekly check-in" done={log.checkins.length > 0}>
        {!iv ? (
          <p className="sos-note">Record the intervention first.</p>
        ) : (
          <>
            <p className="sos-note" style={{ marginBottom: "16px" }}>
              Two SHIM items and a line about side effects. Once a week is
              enough; the pattern is what your clinician reads.
            </p>
            <Field label="Date" hint={futureCheckin ? <span role="alert">Use today or an earlier date.</span> : "Blank means today."}>
              <input
                className="sos-field"
                type="date"
                max={todayIso()}
                value={ciDate}
                onChange={(e) => setCiDate(e.target.value)}
              />
            </Field>
            <Scale
              label="Hard enough for penetration"
              value={ciFirm}
              anchors={FIRMNESS_ANCHORS}
              onChange={setCiFirm}
            />
            <Scale
              label="Confidence"
              value={ciConf}
              anchors={CONFIDENCE_ANCHORS}
              onChange={setCiConf}
            />
            <Field label="Side effects / warning signs" hint="Headache, flushing, pain, anything prolonged. Blank is a valid answer.">
              <input
                className="sos-field"
                type="text"
                value={ciSide}
                onChange={(e) => setCiSide(e.target.value)}
              />
            </Field>
            <Field label="Notes">
              <textarea
                className="sos-field"
                rows={2}
                value={ciNotes}
                onChange={(e) => setCiNotes(e.target.value)}
              />
            </Field>
            <button
              type="button"
              className="sos-btn sos-btn--primary"
              disabled={!canAddCheckin}
              onClick={addCheckin}
              style={{
                border: "none",
                cursor: canAddCheckin ? "pointer" : "not-allowed",
                opacity: canAddCheckin ? 1 : 0.45,
              }}
            >
              Add check-in
            </button>

            {sorted.length >= 2 && (
              <p className="sos-note">Each point is one check-in. Spacing follows entry order, regardless of time between visits. These two ratings are not a full SHIM score.</p>
            )}
            {trendBlock}
            {sorted.length > 0 && (
              <div className="sos-log-table" role="region" aria-label="Recorded check-ins" tabIndex={0}>
                <table className="sos-ledger" style={{ marginTop: "24px" }}>
                  <caption className="sos-sr-only">Recorded check-ins</caption>
                  <thead>
                    <tr>
                      <th scope="col" className="n">Wk</th>
                      <th scope="col">Date</th>
                      <th scope="col" className="n">Firm</th>
                      <th scope="col" className="n">Conf</th>
                      <th scope="col">Side effects</th>
                      <th scope="col"><span className="sos-sr-only">Remove</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {sorted.map((c) => (
                      <tr key={c.id}>
                        <td className="n">{weekOf(log, c.date)}</td>
                        <td>{formatDate(c.date)}</td>
                        <td className="n" style={{ color: "var(--sos-text-hi)" }}>{c.firmness}</td>
                        <td className="n" style={{ color: "var(--sos-text-hi)" }}>{c.confidence}</td>
                        <td>{c.sideEffects || "—"}</td>
                        <td className="n">
                          <button
                            type="button"
                            onClick={() => removeCheckin(c.id)}
                            aria-label={`Remove check-in from ${formatDate(c.date)}`}
                            style={{
                              background: "none",
                              border: 0,
                              color: "var(--sos-text-lo)",
                              cursor: "pointer",
                              fontFamily: "var(--sos-mono)",
                              fontSize: "12px",
                            }}
                          >
                            remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </Section>

      {/* 4 · outcome */}
      <Section num="4" title="Outcome" done={Boolean(log.outcome)}>
        {!iv ? (
          <p className="sos-note">Record the intervention first.</p>
        ) : (
          <>
            <p className="sos-note" style={{ marginBottom: "16px" }}>
              Close the log when the trial ends, whichever way it went. A
              &quot;stopped early&quot; with the reason is as useful to a
              clinician as a win.
            </p>
            {!log.outcome ? (
              <Field label="Close this log" hint="Choosing a result closes the log. You can reopen it.">
                <select className="sos-field" value=""
                  onChange={(e) => setOutcome({ result: e.target.value as OutcomeResult })}>
                  <option value="" disabled>Choose a result</option>
                  {(Object.keys(OUTCOME_LABELS) as OutcomeResult[]).map((r) =>
                    <option key={r} value={r}>{OUTCOME_LABELS[r]}</option>)}
                </select>
              </Field>
            ) : (
              <>
                <div style={{ display: "grid", gap: "0 16px", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
                  <Field label="Date">
                    <input
                      className="sos-field"
                      type="date"
                      value={log.outcome.date}
                      onChange={(e) => setOutcome({ date: e.target.value })}
                    />
                  </Field>
                  <Field label="Result">
                    <select
                      className="sos-field"
                      value={log.outcome.result}
                      onChange={(e) => setOutcome({ result: e.target.value as OutcomeResult })}
                    >
                      {(Object.keys(OUTCOME_LABELS) as OutcomeResult[]).map((r) => (
                        <option key={r} value={r}>
                          {OUTCOME_LABELS[r]}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <ScoreField label="SHIM score now (5–25)" hint="Re-take the self-check for a before/after."
                    value={log.outcome.shim} onChange={(shim) => setOutcome({ shim })} />
                </div>
                <Field label="Summary" hint="What happened, and what you'd want your clinician to know.">
                  <textarea
                    className="sos-field"
                    rows={3}
                    value={log.outcome.summary}
                    onChange={(e) => setOutcome({ summary: e.target.value })}
                  />
                </Field>
                <button
                  type="button"
                  className="sos-btn sos-btn--ghost"
                  style={ghostBtn}
                  onClick={() => commit({ ...log, outcome: null })}
                >
                  Reopen the log
                </button>
              </>
            )}
          </>
        )}
      </Section>

      <LogTimeline log={log} />

      {/* clinician export */}
      <div id="log-report" tabIndex={-1} className="sos-clinician" style={{ marginTop: "30px" }}>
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
            style={ghostBtn}
          >
            Print / save as PDF
          </button>
        </div>

        <div className="sos-clinician-print log-sheet">
          <ClinicianLetterhead title="Protocol log summary" date={stamp} grades={["anecdote", ...(info ? [info.grade] : [])]}>
            <p style={{ marginTop: 0 }}>
              A patient-kept record of {wording.intro}, weekly self-ratings on
              two IIEF-5 items, and outcome.
            </p>

            {/* Once closed, baseline, outcome and every check-in are below; recent averages would only repeat them. */}
            {(!log.outcome || includeLabs) && <VisitSnapshot summary={summary} includeLabs={includeLabs} />}
            <p className="sos-letterhead__legend-title" style={{ margin: "16px 0 8px" }}>
              Intervention{iv ? ` · started ${formatDate(iv.started)}` : ""}
            </p>
            {iv && info ? (
              <>
                <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--sos-mono)", fontSize: "13px" }}>
                  <tbody>
                    <Row k="Category" v={info.label} />
                    <Row k="Name" v={iv.name || "—"} />
                    <Row k={wording.row} v={iv.regimen || "—"} />
                    <Row k="Prescriber" v={iv.prescriber || (iv.category === "unsupervised" ? "none (unsupervised)" : "—")} />
                  </tbody>
                </table>
                <p className="log-grade">
                  <EvidenceBadge grade={info.grade} />
                  <span>Evidence for this category as a whole. {info.note}</span>
                </p>
              </>
            ) : (
              <p style={{ margin: 0 }}>Not yet recorded.</p>
            )}

            <div className="log-before-after">
              <div>
                <p className="sos-letterhead__legend-title" style={{ margin: "16px 0 8px" }}>
                  Baseline · {formatDate(log.baseline.date)}
                </p>
                <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--sos-mono)", fontSize: "13px" }}>
                  <tbody>
                    <Row k="IIEF-5 / SHIM" v={log.baseline.shim != null ? `${log.baseline.shim} / 25` : "not taken"} />
                    {log.baseline.notes && <Row k="Notes" v={log.baseline.notes} />}
                  </tbody>
                </table>
              </div>
              <div>
                <p className="sos-letterhead__legend-title" style={{ margin: "16px 0 8px" }}>
                  Outcome{log.outcome ? ` · ${formatDate(log.outcome.date)}` : ""}
                </p>
                {log.outcome ? (
                  <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--sos-mono)", fontSize: "13px" }}>
                    <tbody>
                      <Row k="Result" v={OUTCOME_LABELS[log.outcome.result]} />
                      <Row
                        k="SHIM, before → after"
                        v={`${log.baseline.shim ?? "—"} → ${log.outcome.shim ?? "—"}`}
                      />
                      {log.outcome.summary && <Row k="Summary" v={log.outcome.summary} />}
                    </tbody>
                  </table>
                ) : (
                  <p style={{ margin: 0 }}>Trial still in progress.</p>
                )}
              </div>
            </div>

            <p className="sos-letterhead__legend-title" style={{ margin: "16px 0 8px" }}>
              Weekly check-ins ({sorted.length})
            </p>
            {trendBlock}
            {sorted.length ? (
              <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--sos-mono)", fontSize: "12px" }}>
                <thead>
                  <tr style={{ color: "var(--sos-text-lo)", textAlign: "left" }}>
                    <th style={{ padding: "4px 0", fontWeight: 500 }}>Wk</th>
                    <th style={{ padding: "4px 0", fontWeight: 500 }}>Date</th>
                    <th style={{ padding: "4px 0", fontWeight: 500 }}>Firmness</th>
                    <th style={{ padding: "4px 0", fontWeight: 500 }}>Confidence</th>
                    <th style={{ padding: "4px 0", fontWeight: 500 }}>Side effects / notes</th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((c) => (
                    <tr key={c.id} style={{ borderTop: "1px solid var(--sos-line)" }}>
                      <td style={{ padding: "5px 8px 5px 0" }}>{weekOf(log, c.date)}</td>
                      <td style={{ padding: "5px 8px 5px 0" }}>{formatDate(c.date)}</td>
                      <td style={{ padding: "5px 8px 5px 0" }}>{c.firmness} / 5</td>
                      <td style={{ padding: "5px 8px 5px 0" }}>{c.confidence} / 5</td>
                      <td style={{ padding: "5px 0" }}>{[c.sideEffects, c.notes].filter(Boolean).join(" · ") || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p style={{ margin: 0 }}>None yet.</p>
            )}

            <p className="log-grade">
              <EvidenceBadge grade="anecdote" />
              <span>
                This log is one person&apos;s experience (n=1). It is a signal
                to discuss, not evidence that the intervention works.
              </span>
            </p>
          </ClinicianLetterhead>
        </div>
      </div>
    </div>
  );
}
