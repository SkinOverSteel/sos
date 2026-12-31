import "./cost-timeline.css";
import { useState } from "react";
import { crossover, projectionMonths, type Projection } from "@/lib/provider-quote";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const money = (cents: number) => usd.format(cents / 100);
const milestones = [12, 24, 36];

function Chart({ rows }: { rows: Projection[] }) {
  const [month, setMonth] = useState(12);
  const ceiling = Math.max(1, ...rows.map(row => row.totals[projectionMonths]));
  const y = (amount: number) => 98 - 96 * amount / ceiling;
  return <div className="cost-chart">
    <p className="sos-note">Cumulative cost in USD · {money(0)} to {money(ceiling)}</p>
    <svg viewBox="0 0 360 100" preserveAspectRatio="none" aria-hidden="true">
      {[0,12,24,36].map(m => <path key={m} d={`M${m * 10} 0V100`} stroke="var(--journal-rule)" />)}
      {rows.map(row => <polyline key={row.slug} fill="none" vectorEffect="non-scaling-stroke"
        points={row.totals.map((value, m) => `${m * 10},${y(value)}`).join(" ")} />)}
      <path d={`M${month * 10} 0V100`} stroke="currentColor" vectorEffect="non-scaling-stroke" />
    </svg>
    <label>
      <span className="sos-label">Explore a month</span>
      <input type="range" min="0" max={projectionMonths} value={month}
        aria-valuetext={month ? "Month " + month : "Upfront"}
        onChange={event => setMonth(Number(event.target.value))} />
    </label>
    <div className="cost-stops">
      {[0, ...milestones].map(m => <button key={m} type="button" aria-pressed={m === month}
        aria-label={m ? "Show month " + m : "Show upfront fees"}
        onClick={() => setMonth(m)}>{m || "Start"}</button>)}
    </div>
    <div aria-live="polite" aria-atomic="true">
      <strong>{month ? "Month " + month : "Upfront fees"}</strong>
      <ul>{rows.map(row => <li key={row.slug}>
        <span>{row.name}</span><b>{money(row.totals[month])}</b>
      </li>)}</ul>
    </div>
  </div>;
}

export function CostTimeline({ rows, print = false }: { rows: Projection[]; print?: boolean }) {
  const partial = rows.filter(row => row.gaps.length);
  return <section className={"cost-timeline" + (print ? "" : " no-print")} aria-label="Cost over time">
    <h3>Cost over time</h3>
    <p>Assumes unchanged prices and services. One-time fees count at the start. Monthly charges repeat and yearly extras spread evenly across each year. Actual billing dates may differ.</p>
    {!!partial.length && <div className="cost-warning">
      <strong>Partial projection</strong>
      {partial.map(row => <p key={row.slug}>{row.name} · {row.gaps.join(" · ")}</p>)}
      <p>Missing or excluded costs could change the totals and crossing points.</p>
    </div>}
    {!print && <Chart rows={rows} />}
    <table>
      <caption>Counted charges and projected subtotals</caption>
      <thead><tr><th scope="col">USD</th>{rows.map(row => <th key={row.slug} scope="col">{row.name}</th>)}</tr></thead>
      <tbody>
        <tr><th scope="row">Upfront</th>{rows.map(row => <td data-provider={row.name} key={row.slug}>{money(row.fees)}</td>)}</tr>
        <tr><th scope="row">Monthly charges</th>{rows.map(row => <td data-provider={row.name} key={row.slug}>{money(row.recurring)}</td>)}</tr>
        <tr><th scope="row">Yearly extras</th>{rows.map(row => <td data-provider={row.name} key={row.slug}>{row.annualExtras === null ? "Unconfirmed" : money(row.annualExtras)}</td>)}</tr>
        {milestones.map(m => <tr key={m}><th scope="row">Month {m}</th>
          {rows.map(row => <td data-provider={row.name} key={row.slug}>{money(row.totals[m])}</td>)}
        </tr>)}
      </tbody>
    </table>
    {rows.flatMap((a, i) => rows.slice(i + 1).map(b =>
      <p className="cost-crossing" key={a.slug + "/" + b.slug}>
        <strong>{a.name} and {b.name}</strong> · {crossover(a,b)}
      </p>
    ))}
  </section>;
}
