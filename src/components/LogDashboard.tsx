import { useRef, useState } from "react";
import { formatDate, labMeasures, newId, validReading, type LabReading, type Log } from "@/lib/log";
import type { Checkpoint } from "@/lib/labs";
import { isIsoDate } from "@/lib/vault/protocol-model";
import { Field } from "./Field";

function offset(day: string, days: number) {
  const point = new Date(day + "T00:00:00Z");
  point.setUTCDate(point.getUTCDate() + days);
  return point.toISOString().slice(0,10);
}

function period(log: Log, end: string, days: number) {
  const start = offset(end, 1 - days);
  const rows = log.checkins.filter(r => isIsoDate(r.date) && r.date >= start && r.date <= end);
  const mean = (key: "firmness" | "confidence") =>
    rows.length ? (rows.reduce((sum,r) => sum + r[key],0) / rows.length).toFixed(1) : "—";
  return { start, end, count: rows.length, firmness: mean("firmness"), confidence: mean("confidence") };
}

export function summarize(log: Log, days: number, today: string, checkpoints: Checkpoint[]) {
  const closed = log.outcome?.date;
  const end = isIsoDate(closed) && closed < today ? closed : today;
  const current = period(log, end, days);
  const previous = period(log, offset(end, -days), days);
  const upcoming = log.outcome ? [] : checkpoints.filter(c => c.state !== "past");
  const labs = [...(log.labHistory ?? [])].sort((a,b) => b.day.localeCompare(a.day));
  const pairs = Array.from(new Set(labs.map(r => r.measure)), measure =>
    labs.filter(r => r.measure === measure).slice(0,2));
  return { days, ...current, previous, upcoming, pairs };
}

type Summary = ReturnType<typeof summarize>;
function Snapshot({summary: s}: {summary: Summary}) {
  return <>
    {s.previous.count > 0 ? (
      <table className="rating-comparison">
        <caption>Average check-in ratings out of 5</caption>
        <thead><tr><th scope="col">Period</th><th scope="col">Firmness</th><th scope="col">Confidence</th></tr></thead>
        <tbody>
          {[s, s.previous].map((row, i) => (
            <tr key={row.start}>
              <th scope="row">{i === 0 ? "Selected" : "Previous"} · {row.count} {row.count === 1 ? "entry" : "entries"}
                <span>{formatDate(row.start)} – {formatDate(row.end)}</span></th>
              <td>{row.firmness}</td><td>{row.confidence}</td>
            </tr>
          ))}
        </tbody>
      </table>
    ) : <>
      <p>{formatDate(s.start)} – {formatDate(s.end)} · {s.count} {s.count === 1 ? "entry" : "entries"}</p>
      {s.count ? <p>Average ratings out of 5 · Firmness <strong>{s.firmness}</strong> · Confidence <strong>{s.confidence}</strong></p>
        : <p>No ratings recorded in this period.</p>}
    </>}
    {!s.count && s.previous.count > 0 && <p>No ratings recorded in the selected period.</p>}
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
  if (!summary.count && !summary.previous.count && !summary.upcoming.length && !includeLabs) return null;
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
  const [editing, setEditing] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  function endEdit() {
    setEditing(null);
    setValue("");
  }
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
        const row = { id:editing ?? newId(), measure, day, value:value.trim() };
        if (!validReading(row) || day > today) return setStatus("Use a past or current day and a number such as 4.2.");
        if (readings.some(r => r.id !== editing && r.measure === measure && r.day === day))
          return setStatus("This test and unit already have a reading for that day. Edit the existing reading below.");
        save(editing ? readings.map(r => r.id === editing ? row : r) : [...readings, row]);
        endEdit();
        setStatus(editing ? "Reading updated." : "Reading added to the Log.");
      }}>
        <Field label="Test and units"><select className="sos-field" value={measure}
          onChange={e=>setMeasure(e.target.value as LabReading["measure"])}>
          {Object.entries(labMeasures).map(([key,label])=><option key={key} value={key}>{label}</option>)}
        </select></Field>
        <Field label="Day on report"><input className="sos-field" type="date" required max={today} value={day} onChange={e=>setDay(e.target.value)} /></Field>
        <Field label={<>Lab value · <span>{labMeasures[measure].split(" · ")[1]}</span></>}><input ref={input} className="sos-field" required inputMode="decimal" maxLength={14} value={value} onChange={e=>setValue(e.target.value)} /></Field>
        <button type="submit" className="sos-btn sos-btn--ghost">{editing ? "Save correction" : "Add reading"}</button>
        {editing && <button type="button" className="sos-btn sos-btn--ghost" onClick={() => {
          endEdit();
          setStatus("Original reading kept.");
        }}>Cancel edit</button>}
      </form>
      <p role="status">{status}</p>
      {readings.length > 0 && <>
        <p>Latest two readings per test and unit · all dates</p>
        <LabPairs summary={summary} />
        <details><summary>All readings and corrections</summary>
          {[...readings].sort((a,b) => b.day.localeCompare(a.day)).map(r =>
            <div className="lab-row" key={r.id}>
              <span>{formatDate(r.day)} · {labMeasures[r.measure]} · <b>{r.value}</b></span>
              <button type="button" className="sos-btn sos-btn--ghost" disabled={!!editing} onClick={() => {
                setEditing(r.id);
                setMeasure(r.measure);
                setDay(r.day);
                setValue(r.value);
                setStatus("Editing the reading from " + formatDate(r.day) + ".");
                input.current?.focus();
              }}>Edit reading</button>
              <button type="button" className="sos-btn sos-btn--ghost" disabled={!!editing} onClick={()=>{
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
