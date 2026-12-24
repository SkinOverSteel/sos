import { Callout } from "@/components/Callout";
import { formatDate } from "@/lib/log";
import type { RegulatorAction } from "@/lib/providers";

/** Regulator actions, shown wherever the provider's grade is. Renders nothing without one. */
export function ProviderRecord({ record, name }: { record?: RegulatorAction[]; name?: string }) {
  if (!record?.length) return null;
  return (
    <Callout label={name ? `Regulator record · ${name}` : "Regulator record"} tone="alert">
      <ul className="sos-note" style={{ display: "grid", gap: "8px", listStyle: "none", padding: 0 }}>
        {record.map((r) => (
          <li key={r.url}>
            <time dateTime={r.date}>{formatDate(r.date)}</time>{" · "}
            <a href={r.url} target="_blank" rel="noopener noreferrer">{r.body}</a>. {r.text}
          </li>
        ))}
      </ul>
    </Callout>
  );
}
