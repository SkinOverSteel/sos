import { useState } from "react";
import { formatDate, labMeasures, newId, validReading, type LabReading, type Log } from "@/lib/log";
import type { Checkpoint } from "@/lib/labs";
import { isIsoDate } from "@/lib/vault/protocol-model";
import { Field } from "./Field";

export function summarize(log: Log, days: number, today: string, checkpoints: Checkpoint[]) {
  const closed = log.outcome?.date;
  const end = isIsoDate(closed) && closed < today ? closed : today;
  const first = new Date(end + "T00:00:00Z");
  first.setUTCDate(first.getUTCDate() - days + 1);
  const start = first.toISOString().slice(0,10);
  const rows = log.checkins.filter(r => isIsoDate(r.date) && r.date >= start && r.date <= end);
  const mean = (key: "firmness" | "confidence") =>
    rows.length ? (rows.reduce((sum,r) => sum + r[key],0) / rows.length).toFixed(1) : "—";
  const upcoming = log.outcome ? [] : checkpoints.filter(c => c.state !== "past");
  const labs = [...(log.labHistory ?? [])].sort((a,b) => b.day.localeCompare(a.day));
  const pairs = Array.from(new Set(labs.map(r => r.measure)), measure =>
    labs.filter(r => r.measure === measure).slice(0,2));
  return { days, start, end, count: rows.length, firmness: mean("firmness"), confidence: mean("confidence"), upcoming, pairs };
}

type Summary = ReturnType<typeof summarize>;
function Snapshot({summary: s}: {summary: Summary}) {
  return <>
    <p>{formatDate(s.start)} – {formatDate(s.end)} · {s.count} {s.count === 1 ? "entry" : "entries"}</p>
    {s.count ? <p>Average ratings out of 5 · Firmness <strong>{s.firmness}</strong> · Confidence <strong>{s.confidence}</strong></p>
      : <p>No ratings recorded in this period.</p>}
    {s.upcoming.map(c => <p key={c.title}><strong>{c.state === "open" ? "Current" : "Upcoming"} · {c.title}</strong>
      {" · "}{formatDate(c.from)} – {formatDate(c.to)}</p>)}
  </>;
}

function LabPairs({summary}: {summary: Summary}) {
  return <div className="log-pairs">
    {summary.pairs.map(([current, previous]) => <div key={current.measure}>
      <strong>{labMeasures[current.measure]}</strong>
      <p>{previous && <span>{formatDate(previous.day)} · <b>{previous.value}</b> → </span>}
        <span>{formatDate(current.day)} · <b>{current.value}</b></span></p>
    </div>)}
  </div>;
}

export function VisitSnapshot({summary, includeLabs}: {summary: Summary; includeLabs: boolean}) {
  if (!summary.count && !summary.upcoming.length && !includeLabs) return null;
  return <div className="log-visit">
    <p className="sos-letterhead__legend-title">{summary.days}-day review</p>
    <Snapshot summary={summary} />
    {includeLabs && <><p><strong>Patient-entered labs · latest two per test and unit across all dates</strong></p>
      <LabPairs summary={summary} /></>}
  </div>;
}

type Props = {
  summary: Summary;
  today: string;
  readings: LabReading[];
  changeDays: (days: number) => void;
  save: (rows: LabReading[]) => void;
  includeLabs: boolean;
  onInclude: (value:boolean) => void;
};

export function LogDashboard({summary, today, readings, changeDays, save, includeLabs, onInclude}: Props) {
  const [measure, setMeasure] = useState<LabReading["measure"]>("total");
  const [day, setDay] = useState("");
  const [value, setValue] = useState("");
  const [status, setStatus] = useState("");
  return <section aria-label="Progress and labs" className="log-dashboard no-print">
    <h2>Progress review</h2>
    <div className="periods" role="group" aria-label="Rating period">
      {[30,60,90].map(n => <button key={n} type="button" aria-pressed={summary.days === n}
        onClick={() => changeDays(n)}>{n} days</button>)}
    </div>
    <div aria-live="polite"><Snapshot summary={summary} /></div>
    {summary.upcoming.length > 0 && <a href="#log-step-2">Check monitoring details and sources →</a>}
    <details>
      <summary>Lab history · {readings.length} {readings.length === 1 ? "reading" : "readings"}</summary>
      <p>Use the units on your report. Only matching tests and units are grouped.
        Different lab methods may give different results. These entries stay in this browser and your Log backup.</p>
      <form onSubmit={e => {
        e.preventDefault();
        const row = { id:newId(), measure, day, value:value.trim() };
        if (!validReading(row) || day > today) return setStatus("Use a past or current day and a number such as 4.2.");
        if (readings.some(r => r.measure === measure && r.day === day))
          return setStatus("This test and unit already have a reading for that day. Remove it below to enter a correction.");
        save([...readings, row]);
        setValue("");
        setStatus("Reading added to the Log.");
      }}>
        <Field label="Test and units"><select className="sos-field" value={measure}
          onChange={e=>setMeasure(e.target.value as LabReading["measure"])}>
          {Object.entries(labMeasures).map(([key,label])=><option key={key} value={key}>{label}</option>)}
        </select></Field>
        <Field label="Day on report"><input className="sos-field" type="date" required max={today} value={day} onChange={e=>setDay(e.target.value)} /></Field>
        <Field label={<>Lab value · <span>{labMeasures[measure].split(" · ")[1]}</span></>}><input className="sos-field" required inputMode="decimal" maxLength={14} value={value} onChange={e=>setValue(e.target.value)} /></Field>
        <button type="submit" className="sos-btn sos-btn--ghost">Add reading</button>
      </form>
      <p role="status">{status}</p>
      {readings.length > 0 && <>
        <p>Latest two readings per test and unit · all dates</p>
        <LabPairs summary={summary} />
        <details><summary>All readings and corrections</summary>
          {[...readings].sort((a,b) => b.day.localeCompare(a.day)).map(r =>
            <div key={r.id}>{formatDate(r.day)} · {labMeasures[r.measure]} · {r.value}{" "}
              <button type="button" className="sos-btn sos-btn--ghost" onClick={()=>{
                save(readings.filter(x=>x.id!==r.id));
                setStatus("Reading removed.");
              }}>Remove reading</button>
            </div>)}
        </details>
      </>}
    </details>
    {readings.length > 0 && <label><input type="checkbox" checked={includeLabs} onChange={e=>onInclude(e.target.checked)} />
      {" "}Include the latest two readings per test and unit on this visit sheet</label>}
    <a href="#log-report">Review the clinician sheet →</a>
  </section>;
}
