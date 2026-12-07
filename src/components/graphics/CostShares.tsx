/** Paired with the estimator's exact dollar ledger. No independent price assumptions. */
export function CostShares({ lines, total }: {
  lines: readonly { k: string; annual: number }[];
  total: number;
}) {
  if (!Number.isFinite(total) || total <= 0 || lines.some(line => line.annual < 0)) return null;
  const rows = lines.map(line => ({ name: line.k, percent: 100 * line.annual / total }));
  const description = rows.map(row => `${row.name} ${Math.round(row.percent)}%`).join(", ");
  return (
    <svg className="cost-shares" viewBox={`0 0 320 ${24 * rows.length}`} role="img" aria-label={`Share of annual cost. ${description}`}>
      <title>Share of annual cost</title>
      {rows.map(({ name, percent }, i) => (
        <g key={name} transform={`translate(0 ${i * 24 + 15})`}>
          <text fill="currentColor">{name}</text>
          <path d="M98 -4h178" stroke="var(--sos-line)" />
          <rect x="98" y="-7" width={1.78 * percent} height="6" fill="var(--sos-copper)" />
          <text x="319" textAnchor="end" fill="currentColor">{Math.round(percent)}%</text>
        </g>
      ))}
    </svg>
  );
}
