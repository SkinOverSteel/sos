import { EvidenceBadge } from "@/components/EvidenceBadge";
import type { Entry } from "@/lib/reputation-vs-label/registry";

export function EntryMeta({ entry }: { entry: Entry }) {
  return (
    <div className="sos-lib__meta">
      <span className="sos-badge">{entry.schedule}</span>
      <EvidenceBadge grade={entry.evidenceLabel === "strong" ? "established" : "emerging"} />
      <span className="sos-note">Evidence for labeled use · {entry.evidenceLabel}</span>
    </div>
  );
}
