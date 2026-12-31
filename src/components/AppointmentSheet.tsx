"use client";

import "./journal-calculator.css";
import "./journal-worksheets.css";

import { useId, useState, useSyncExternalStore } from "react";
import { useVisitQuestion } from "./VisitQuestion";
import Link from "next/link";
import { ClinicianLetterhead } from "@/components/ClinicianLetterhead";
import { PrepPacketBanner, type SaveStatus } from "@/components/PrepPacketBanner";
import { useReady } from "@/components/ReadyForm";
import { topics } from "@/lib/topics";
import { updatePacket } from "@/lib/prep-packet";

/**
 * The appointment sheet: the raw material a clinician needs, on one printed
 * page. It is a form and a printout and nothing else: state lives in memory
 * only (no storage, no network), so closing the tab discards it. That is
 * deliberate; this is the tool most likely to be filled in on a shared
 * computer the night before a visit. The one exception is the explicit
 * "Save to Prep Packet" button, which copies it into this browser's
 * localStorage only when pressed.
 *
 * It records the member's own history and questions. It never suggests a
 * test, a drug or a dose.
 */
const ONSET = ["Sudden", "Gradual", "Not sure"] as const;
const MORNING = ["Still there", "Fewer than before", "Gone", "Not sure"] as const;

const LABS = [
  "Total testosterone",
  "SHBG",
  "LH and FSH",
  "Prolactin",
  "Estradiol",
  "HbA1c or fasting glucose",
  "Lipid panel",
  "Hematocrit (CBC)",
  "PSA",
] as const;

const QUESTIONS = [
  "What do you think is causing this, and what is the working diagnosis?",
  "Which tests are you ordering, and what would each result change?",
  "What will each test or treatment cost me, before it happens?",
  "Can I have copies of my results, with the values and reference ranges?",
  "If this treatment doesn’t work, what is the next step?",
  "What should make me call you, and what should send me to the ER?",
] as const;

function toggle(list: string[], item: string): string[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

// Keep the static letterhead undated through hydration. A mismatched date
// remounts the form and closes the guide disclosure opened by the URL.
const subscribe = () => () => {};
const localDate = () => new Date().toLocaleDateString("en-US", {
  year: "numeric", month: "short", day: "numeric",
});

export function AppointmentSheet() {
  const uid = useId();
  const suggestion = useVisitQuestion();
  const ready = useReady();
  const [situation, setSituation] = useState("");
  const [started, setStarted] = useState("");
  const [onset, setOnset] = useState("");
  const [morning, setMorning] = useState("");
  const [shim, setShim] = useState("");
  const [taking, setTaking] = useState("");
  const [labs, setLabs] = useState<string[]>([]);
  const [questions, setQuestions] = useState<string[]>([]);
  const [ownQuestions, setOwnQuestions] = useState("");
  const [saved, setSaved] = useState<SaveStatus>("idle");

  const shimNum = Number(shim);
  const shimValid = shim !== "" && Number.isInteger(shimNum) && shimNum >= 5 && shimNum <= 25;
  const stamp = useSyncExternalStore(subscribe, localDate, () => "");
  const own = ownQuestions.split("\n").map((q) => q.trim()).filter(Boolean);
  const allQuestions = [...new Set([...questions, ...own])];
  const hasHistory = Boolean(situation || started || onset || morning || labs.length);
  const empty = !hasHistory && !shimValid && !taking && allQuestions.length === 0;

  function questionChoice(q: string) {
    return (
      <label key={q} className="sos-sheet__check">
        <input type="checkbox" checked={questions.includes(q)}
          onChange={() => setQuestions((v) => toggle(v, q))} />
        <span>{q}</span>
      </label>
    );
  }

  return (
    <div className="journal-calculator appointment-sheet" inert={!ready} aria-busy={!ready} onChange={() => setSaved("idle")}>
      {suggestion && (
        <fieldset className="visit-question">
          <legend>From the article</legend>
          {questionChoice(suggestion)}
          <p className="sos-note">Check to include this question, or write your own in section 05.</p>
        </fieldset>
      )}
      <section className="sos-frame sos-frame--pad" style={{ marginBottom: "18px" }}>
        <h2 className="sos-h2" style={{ marginBottom: "16px" }}><span className="sos-index-n">01</span> What is happening</h2>
        <label className="sos-label" htmlFor={`${uid}-sit`}>In your words</label>
        <textarea
          id={`${uid}-sit`}
          className="sos-field"
          rows={4}
          value={situation}
          onChange={(e) => setSituation(e.target.value)}
          aria-describedby={`${uid}-sit-hint`}
        />
        <p id={`${uid}-sit-hint`} className="sos-note" style={{ margin: "6px 0 16px", fontSize: "13px" }}>
          What changed, when you notice it and what you want help with.
        </p>
        <div className="visit-timing">
          <div>
            <label className="sos-label" htmlFor={`${uid}-start`}>When it started</label>
            <input
              id={`${uid}-start`}
              className="sos-field"
              type="text"
              placeholder="e.g. about a year ago"
              value={started}
              onChange={(e) => setStarted(e.target.value)}
            />
          </div>
          <div>
            <label className="sos-label" htmlFor={`${uid}-onset`}>How it started</label>
            <select id={`${uid}-onset`} className="sos-field" value={onset} onChange={(e) => setOnset(e.target.value)}>
              <option value="">Choose one</option>
              {ONSET.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="sos-label" htmlFor={`${uid}-am`}>Morning erections · optional</label>
            <select id={`${uid}-am`} className="sos-field" value={morning} onChange={(e) => setMorning(e.target.value)}>
              <option value="">Choose one</option>
              {MORNING.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="sos-frame sos-frame--pad" style={{ marginBottom: "18px" }}>
        <h2 className="sos-h2" style={{ marginBottom: "16px" }}><span className="sos-index-n">02</span> Your score</h2>
        <label className="sos-label" htmlFor={`${uid}-shim`}>SHIM (IIEF-5) total · optional</label>
        <input
          id={`${uid}-shim`}
          className="sos-field"
          style={{ maxWidth: "160px" }}
          type="number"
          inputMode="numeric"
          min={5}
          max={25}
          step={1}
          placeholder="5 to 25"
          value={shim}
          onChange={(e) => setShim(e.target.value)}
          aria-describedby={`${uid}-shim-hint`}
        />
        <p id={`${uid}-shim-hint`} className="sos-note" style={{ marginTop: "6px", fontSize: "13px" }}>
          Don’t have one? <Link prefetch={false} href="/tools/erectile-function-score">Take the SHIM self-check</Link>{" "}
          in another tab, then come back.
        </p>
      </section>

      <section className="sos-frame sos-frame--pad" style={{ marginBottom: "18px" }}>
        <h2 className="sos-h2" style={{ marginBottom: "16px" }}><span className="sos-index-n">03</span> Everything you take</h2>
        <label className="sos-label" htmlFor={`${uid}-take`}>Medications, supplements, anything else</label>
        <textarea
          id={`${uid}-take`}
          className="sos-field"
          rows={4}
          value={taking}
          onChange={(e) => setTaking(e.target.value)}
          aria-describedby={`${uid}-take-hint`}
        />
        <p id={`${uid}-take-hint`} className="sos-note" style={{ marginTop: "6px", fontSize: "13px" }}>
          What, how much, how often, exactly as it is. Include anything that was not prescribed. This is
          history-taking, not a confession.
        </p>
      </section>

      <section className="sos-frame sos-frame--pad" style={{ marginBottom: "18px" }}>
        <h2 className="sos-h2" style={{ marginBottom: "6px" }}><span className="sos-index-n">04</span> Labs you are bringing</h2>
        <p className="sos-note" style={{ marginBottom: "14px", fontSize: "13px" }}>
          Tick the results you have and bring the report itself.{" "}
          <Link prefetch={false} href="/labs">The lab checklists</Link> say what each is for.
        </p>
        <div className="sos-sheet__checks">
          {LABS.map((l) => (
            <label key={l} className="sos-sheet__check">
              <input type="checkbox" checked={labs.includes(l)} onChange={() => setLabs((v) => toggle(v, l))} />
              <span>{l}</span>
            </label>
          ))}
        </div>
      </section>

      <section className="sos-frame sos-frame--pad" style={{ marginBottom: "18px" }}>
        <h2 className="sos-h2" style={{ marginBottom: "14px" }}><span className="sos-index-n">05</span> Questions to ask</h2>
        <div className="sos-sheet__checks sos-sheet__checks--wide">
          {QUESTIONS.map(questionChoice)}
        </div>
        <h3 className="sos-label topic-choices-title">Questions from the guides</h3>
        {topics.map(({ slug, title, prompts }) => {
          const count = prompts.filter(q => questions.includes(q)).length;
          return (
            <details key={slug} className="topic-choices">
              <summary>{title}{count > 0 && <span> · {count} selected</span>}</summary>
              <div id={"questions-" + slug} role="group" aria-label={title} tabIndex={-1}>
                {prompts.map(questionChoice)}
              </div>
            </details>
          );
        })}
        <label className="sos-label" htmlFor={`${uid}-own`} style={{ marginTop: "18px" }}>
          Your own, one per line
        </label>
        <textarea
          id={`${uid}-own`}
          className="sos-field"
          rows={3}
          value={ownQuestions}
          onChange={(e) => setOwnQuestions(e.target.value)}
        />
      </section>

      <div style={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap", margin: "28px 0 14px" }}>
        <button
          type="button"
          className="sos-btn sos-btn--primary"
          onClick={() => window.print()}
          disabled={empty}
        >
          Print / save as PDF
        </button>
        <span className="sos-note">
          {empty ? "Fill in at least one section first." : "Print a copy or save these details to your packet."}
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap", margin: "0 0 14px" }}>
        <button
          type="button"
          className="sos-btn sos-btn--ghost"
          disabled={empty}
          onClick={() => {
            const written = updatePacket((prev) => {
              const existing = prev.questions;
              const add = allQuestions
                .filter((q) => !existing.some((e) => e.text === q))
                .map((q, i) => ({ id: `q-sheet-${Date.now()}-${i}`, text: q }));
              return {
                ...prev,
                appointment: hasHistory ? { situation, started, onset, morning, labsBringing: LABS.filter((l) => labs.includes(l)), updatedAt: new Date().toISOString() } : prev.appointment,
                medicationsHistory: taking
                  ? { whatChanged: prev.medicationsHistory?.whatChanged ?? "", duration: prev.medicationsHistory?.duration ?? "", currentMeds: taking }
                  : prev.medicationsHistory,
                // A score typed here never overwrites one from the self-check itself.
                symptomBaseline:
                  prev.symptomBaseline ??
                  (shimValid ? { score: shimNum, severity: "self-reported total", date: stamp } : undefined),
                questions: [...existing, ...add],
              };
            });
            setSaved(written ? "saved" : "failed");
          }}
        >
          Save to Prep Packet on this device
        </button>
        <span className="sos-note" style={{ fontSize: "13px" }}>
          Optional. Stores this sheet in this browser only. Skip it on a shared computer.
        </span>
      </div>
      <PrepPacketBanner status={saved} label="Appointment sheet added to your Clinician Prep Packet" />

      <div className="sos-clinician-print">
        <ClinicianLetterhead title="Appointment sheet" date={stamp}>
          <p style={{ marginTop: 0 }}>
            Patient notes and questions for the visit
          </p>
          <dl className="sos-sheet__out">
            {situation && (
              <div>
                <dt>What is happening</dt>
                <dd>{situation}</dd>
              </div>
            )}
            {(started || onset) && (
              <div>
                <dt>Onset</dt>
                <dd>{[started, onset && `${onset} onset`].filter(Boolean).join(" · ")}</dd>
              </div>
            )}
            {morning && (
              <div>
                <dt>Morning erections</dt>
                <dd>{morning}</dd>
              </div>
            )}
            {shimValid && (
              <div>
                <dt>SHIM (IIEF-5) total</dt>
                <dd>{`${shimNum} of 25, self-scored`}</dd>
              </div>
            )}
            {taking && (
              <div>
                <dt>Currently taking</dt>
                <dd>{taking}</dd>
              </div>
            )}
            {labs.length > 0 && (
              <div>
                <dt>Lab results brought</dt>
                <dd>{LABS.filter((l) => labs.includes(l)).join(", ")}</dd>
              </div>
            )}
            {allQuestions.length > 0 && (
              <div>
                <dt>Questions</dt>
                <dd>
                  <ol>
                    {allQuestions.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ol>
                </dd>
              </div>
            )}
          </dl>
        </ClinicianLetterhead>
      </div>
    </div>
  );
}
