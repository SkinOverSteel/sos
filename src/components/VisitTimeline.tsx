import Link from "next/link";
import { useSyncExternalStore } from "react";
import { OUTCOME_LABELS, type Log, type OutcomeResult } from "@/lib/log";
import {
  formatLabEntry, packetRaw, parsePacket, subscribePacket, summarizeLog,
  type ClinicianPrepPacket, type LogSummary,
} from "@/lib/prep-packet";

// Both tools store calendar days. Never infer an instant or shift dates across zones.
function calendarDay(raw = "") {
  const match = /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2}), (\d{4})$/.exec(raw);
  let day = raw;
  if (match) {
    const month = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ").indexOf(match[1]) + 1;
    day = `${match[3]}-${String(month).padStart(2, "0")}-${match[2].padStart(2, "0")}`;
  }
  return /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(Date.parse(day)) &&
    new Date(day).toISOString().startsWith(day) ? day : "";
}

export function LogTimeline({ log }: { log: Log }) {
  const raw = useSyncExternalStore(subscribePacket, packetRaw, () => null);
  return <VisitTimeline packet={parsePacket(raw)} log={summarizeLog(log)} />;
}

type Props = { packet: ClinicianPrepPacket | null; log: LogSummary | null };

export function VisitTimeline({ packet, log }: Props) {
  const events: { day: string; title: string; detail: string }[] = [];
  function add(date: string | undefined, title: string, ...parts: (string | undefined | false)[]) {
    const detail = parts.filter(Boolean).join(" · ");
    if (detail) events.push({ day: calendarDay(date), title, detail });
  }
  const screen = packet?.symptomBaseline;
  if (screen) add(screen.date, "Self-check saved", `SHIM ${screen.score}/25`);
  const labs = packet?.labSnapshot;
  if (labs) add(labs.date, "Lab snapshot saved",
    labs.totalT != null && `Total T ${labs.totalT} ${labs.totalTUnit ?? "ng/dL"}`,
    labs.shbg != null && `SHBG ${labs.shbg} nmol/L`,
    labs.albumin != null && `Albumin ${labs.albumin} g/dL${labs.albuminAssumed ? " (assumed)" : ""}`,
    labs.freeT != null && `Estimated free T ${labs.freeT.toFixed(2)} ng/dL`,
    labs.bioavailableT != null && `Estimated bioavailable T ${labs.bioavailableT.toFixed(1)} ng/dL`,
    labs.lh && `LH ${formatLabEntry(labs.lh, " mIU/mL")}`,
    labs.fsh && `FSH ${formatLabEntry(labs.fsh, " mIU/mL")}`,
    labs.hba1c && `HbA1c ${formatLabEntry(labs.hba1c, "%")}`,
    labs.hsCrp && `hs-CRP ${formatLabEntry(labs.hsCrp, " mg/L")}`,
    labs.fastingInsulin && `Fasting insulin ${formatLabEntry(labs.fastingInsulin, " µIU/mL")}`);
  if (log) {
    if (log.baselineShim != null) add(log.baselineDate, "Log baseline", `SHIM ${log.baselineShim}/25`);
    add(log.started, "Intervention start", log.interventionName || (log.started && "Name not recorded"));
    const rating = (n?: number) => n && Number.isInteger(n) && n >= 1 && n <= 5 ? n + "/5" : "unavailable";
    for (const point of log.observations ?? []) {
      add(point.date, "Weekly check-in", `Firmness ${rating(point.firmness)}`, `Confidence ${rating(point.confidence)}`,
        point.sideEffects && `Reported side effects — ${point.sideEffects}`);
    }
    add(log.outcomeDate, "Reported outcome",
      log.outcome && Object.hasOwn(OUTCOME_LABELS, log.outcome) && OUTCOME_LABELS[log.outcome as OutcomeResult],
      log.outcomeShim != null && `SHIM ${log.outcomeShim}/25`);
  }
  if (!events.length) return null;
  events.sort((a, b) => (a.day || "9999-99-99").localeCompare(b.day || "9999-99-99"));
  return (
    <details className="visit-history sos-card no-print">
      <summary>What changed? <span>{events.length} {events.length === 1 ? "entry" : "entries"}</span></summary>
      <p className="sos-note">This browser’s Log and current Prep Packet. Lab dates show when the snapshot was saved. Check the report for the draw date.</p>
      <ol>
        {events.map(({ day, title, detail }, i) => (
          <li key={i}>
            {day ? <time dateTime={day}>{day}</time> : <span>Date unknown</span>}
            <div><strong>{title}</strong><br />{detail}</div>
          </li>
        ))}
      </ol>
      <p className="sos-note">Timing alone can’t explain a change. The weekly ratings and SHIM use different scales.</p>
      <Link href="/learn/is-it-helping" prefetch={false}>How to tell whether something is actually helping</Link>
    </details>
  );
}
