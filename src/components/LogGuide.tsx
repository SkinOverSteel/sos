"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { formatDate, INTERVENTIONS, type Baseline, type CheckIn, type Log } from "@/lib/log";
import { packetRaw, parsePacket, subscribePacket } from "@/lib/prep-packet";
import "./log-guide.css";

type ReviewProps = { baseline?: Baseline; copy: (patch: Partial<Baseline>) => void };

export function BaselineReview(props: ReviewProps) {
  const [open, setOpen] = useState(false);
  return (
    <details className="log-review no-print" onToggle={event => setOpen(event.currentTarget.open)}>
      <summary>Review saved results for your baseline</summary>
      {open && <SavedResults {...props} />}
    </details>
  );
}

// Read only after the member opens the review. Copy one item at a time.
function SavedResults({ baseline, copy }: ReviewProps) {
  const raw = useSyncExternalStore(subscribePacket, packetRaw, () => null);
  const packet = parsePacket(raw);
  if (!packet) return <p>This browser couldn’t read your Prep Packet. You can still enter a baseline by hand.</p>;
  const score = packet.symptomBaseline;
  const lab = packet.labSnapshot;
  const note = lab?.totalT && lab.totalTUnit && lab.shbg && lab.freeT
    ? `Calculated ${lab.date} · Total T ${lab.totalT} ${lab.totalTUnit} · SHBG ${lab.shbg} nmol/L` +
      (lab.albumin ? ` · Albumin ${lab.albumin} g/dL${lab.albuminAssumed ? " (assumed)" : ""}` : "") +
      ` · Estimated free T ${lab.freeT.toFixed(2)} ng/dL`
    : null;
  const action = baseline ? "Copy" : "Start with";
  return (
    <>
      <p>Choose only results from before treatment. Check the baseline date after copying.
        Each copy stays in this Log and appears on its clinician sheet, even if you clear the packet.</p>
      {score ? (
        <div>
          <p><strong>SHIM · {score.score}/25</strong> · {score.date}</p>
          {baseline?.shim != null
            ? <p>Your baseline already has a score.</p>
            : <button type="button" className="sos-btn sos-btn--ghost"
                onClick={() => copy({ shim: score.score })}>{action} SHIM score</button>}
        </div>
      ) : <Link prefetch={false} href="/tools/erectile-function-score">Take the five-question self-check</Link>}
      {note ? (
        <div>
          <p>{note}</p>
          {baseline?.notes.includes(note) ? <p>Already in baseline notes.</p> :
            <button type="button" className="sos-btn sos-btn--ghost"
              onClick={() => copy({ notes: [baseline?.notes, note].filter(Boolean).join("\n") })}>
              {action} lab estimate
            </button>}
        </div>
      ) : <Link prefetch={false} href="/tools/free-testosterone">Estimate free testosterone from a lab report</Link>}
    </>
  );
}

function nextWeek(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const day = new Date(date + "T00:00:00Z");
  if (!Number.isFinite(day.valueOf())) return null;
  day.setUTCDate(day.getUTCDate() + 7);
  return day.toISOString().slice(0, 10);
}

export function LogGuide({ log, sorted }: { log: Log; sorted: CheckIn[] }) {
  const latest = sorted.at(-1);
  const previous = sorted.at(-2);
  const iv = log.intervention;
  const started = Boolean(log.baseline.shim || log.baseline.notes.trim());
  const next = latest && nextWeek(latest.date);
  const action = log.outcome
    ? ["Review your summary", "#log-report", "Check the dates, notes and scores before printing."]
    : iv ? ["Record a check-in", "#log-step-3", next
      ? `Next weekly check-in · ${formatDate(next)}. If you missed it, record today’s ratings when ready.`
      : "Rate firmness and confidence once a week. Include any side effects."]
    : started ? ["Add your intervention", "#log-step-2", "Use the name and schedule from your prescription or care plan."]
    : ["Set your baseline", "#log-step-1", "Add a score or a few notes about your starting point. You can come back to finish."];
  const reading = log.outcome ? ["/learn/is-it-helping", "Review what changed"]
    : iv ? [INTERVENTIONS[iv.category].learn, INTERVENTIONS[iv.category].label]
    : log.baseline.shim ? ["/learn/ed-workup", "What to expect at an evaluation"]
    : ["/learn/erectile-function-signal", "Understanding a change in erections"];
  return (
    <section className="log-guide no-print" aria-label="Log progress">
      <div>
        <p className="sos-kicker">{log.outcome ? "Visit preparation" : "Next step"}</p>
        <h3><a href={action[1]}>{action[0]} →</a></h3>
        <p>{action[2]}</p>
        <p>Related reading · <Link prefetch={false} href={reading[0]}>{reading[1]}</Link></p>
      </div>
      {latest && (
        <div>
          <p className="sos-kicker">Latest ratings · out of 5</p>
          <table aria-label="Recent weekly ratings">
            <thead><tr><th scope="col">Rating</th>
              {previous && <th scope="col">{formatDate(previous.date)}</th>}
              <th scope="col">{formatDate(latest.date)}</th></tr></thead>
            <tbody>
              {(["firmness", "confidence"] as const).map(key =>
                <tr key={key}><th scope="row">{key === "firmness" ? "Firmness" : "Confidence"}</th>
                  {previous && <td>{previous[key]}</td>}<td>{latest[key]}</td>
                </tr>)}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
