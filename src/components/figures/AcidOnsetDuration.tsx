import { EvidenceCite } from "@/components/EvidenceCite";
import { Figure } from "@/components/Figure";

// The onset markers show orders of magnitude. Duration uses a linear 24-hour scale.
const rows = [
  { name: "Antacid", onset: "~2 min", minutes: 2, hours: 0.5, duration: "~30 min fasting · up to 3 h after food" },
  { name: "Alginate", onset: "Minutes", minutes: 5, hours: 4, duration: "~4 h of raft coverage" },
  { name: "H2 blocker", onset: "30–60 min", minutes: 45, hours: 10, duration: "~10 h" },
  { name: "PPI", onset: "Hours", minutes: 120, hours: 24, duration: "24 h · full effect in 3–4 days" },
  { name: "Vonoprazan", onset: "Hours on day one", minutes: 120, hours: 24, duration: "24 h" },
];

export function AcidOnsetDuration() {
  return (
    <Figure num={1} caption={
      <>The fastest relief generally wears off first. Only PPIs and vonoprazan can cover a full day.
        The dots show roughly how soon action begins, from minutes to hours. The bars show duration
        on a 24-hour scale. The dotted extension shows how much longer an antacid can last after food.
        Acid control doesn’t guarantee a symptom-free day. <EvidenceCite slug="acid-lineup" marker="[1, 2, 9, 15]" /></>
    }>
      <div className="grid gap-4 px-1 pb-2 text-sm" style={{ fontFamily: "var(--sos-mono)", color: "var(--journal-ink)" }}>
        {rows.map(row => (
          <div key={row.name} className="grid gap-1">
            <div className="flex flex-wrap justify-between gap-x-2">
              <strong>{row.name}</strong>
              <span>{row.onset}</span>
            </div>
            <div aria-hidden="true" className="relative my-1 border-t" style={{ borderColor: "var(--border-instrument)" }}>
              <span className="absolute size-2 -translate-y-1/2 rounded-full bg-current"
                style={{ left: `${Math.log(row.minutes) / Math.log(240) * 100}%` }} />
            </div>
            <div aria-hidden="true" className="relative" style={{ borderColor: "var(--border-instrument)" }}>
              {row.name === "Antacid" && <span className="absolute w-1/8 border-t-8 border-dotted" />}
              <div className="border-t-8" style={{
                width: `${row.hours / 24 * 100}%`,
                borderColor: row.name === "Vonoprazan" ? "var(--sos-signal)" : "currentColor",
              }} />
            </div>
            <span className="text-xs leading-relaxed">{row.duration}</span>
          </div>
        ))}
      </div>
    </Figure>
  );
}
