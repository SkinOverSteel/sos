"use client";

import { useState } from "react";
import { formatDate } from "@/lib/log";

export type TrendPoint = { id: string; week: number; value: number; date: string };

type Props = {
  title: string;
  points: TrendPoint[];
  anchors: [string, string];
};

// Space by observation so two entries in one week remain individually readable.
export function LogTrend({ title, points, anchors }: Props) {
  const [selection, setSelection] = useState<string | null>(null);
  const sorted = [...points].sort((a, b) => a.date.localeCompare(b.date));
  if (sorted.length < 2) return null;

  const last = sorted.length - 1;
  const match = sorted.findIndex(p => p.id === selection);
  const index = match < 0 ? last : match;
  const current = sorted[index];
  const x = (i: number) => 22 + 282 * i / last;
  const y = (value: number) => 92 - (value - 1) * 20;
  const period = current.week > 0 ? `Week ${current.week}` : "Before treatment";
  const readout = `${period} · ${formatDate(current.date)} · ${current.value} of 5`;
  return (
    <figure className="rating-trend">
      <figcaption className="sos-letterhead__legend-title">{title}</figcaption>
      <div className="rating-trend__readout">{readout}</div>
      <svg viewBox="0 0 320 120" width="100%" role="img"
        aria-label={`${title} by check-in. ${sorted.map(p => `${formatDate(p.date)}, ${p.value} of 5`).join(". ")}`}>
        {[1, 2, 3, 4, 5].map(value => (
          <g key={value}>
            <line x1="22" x2="304" y1={y(value)} y2={y(value)} stroke="var(--sos-line)" strokeDasharray={value % 2 ? undefined : "2 3"} />
            <text x="12" y={y(value) + 4} textAnchor="end">{value}</text>
          </g>
        ))}
        <polyline points={sorted.map((p, i) => `${x(i)},${y(p.value)}`).join(" ")}
          fill="none" stroke="var(--sos-copper)" strokeWidth="2" strokeLinejoin="round" />
        {sorted.map((p, i) => (
          <g key={p.id}>
            <circle cx={x(i)} cy={y(p.value)} r="4" fill="var(--sos-copper)" stroke="var(--sos-e2)" />
            <circle cx={x(i)} cy={y(p.value)} r="11" fill="transparent"
              onPointerEnter={() => setSelection(p.id)} onClick={() => setSelection(p.id)} />
          </g>
        ))}
        <circle className="rating-trend__cursor" cx={x(index)} cy={y(current.value)} r="8"
          stroke="var(--sos-copper)" fill="none" pointerEvents="none" />
        <text x="22" y="112">{formatDate(sorted[0].date)}</text>
        <text x="304" y="112" textAnchor="end">{formatDate(sorted[last].date)}</text>
      </svg>
      <input type="range" min="0" max={last} value={index}
        aria-label={`${title} by check-in`} aria-valuetext={readout}
        onChange={e => setSelection(sorted[e.currentTarget.valueAsNumber].id)} />
      <p>1 = {anchors[0]} · 5 = {anchors[1]}</p>
    </figure>
  );
}
