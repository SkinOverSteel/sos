import { LogTrend } from "@/components/LogTrend";
import { CONFIDENCE_ANCHORS, FIRMNESS_ANCHORS, formatDate } from "@/lib/log";
import type { CheckInRecord as CheckInRow } from "@/lib/log-repo/types";

/** The Log's two small-multiple trend lines, fed from Vault check-in rows. */
export function VaultTrend({ checkIns }: { checkIns: CheckInRow[] }) {
  if (checkIns.length < 2) return null;
  const pts = (pick: (c: CheckInRow) => number) =>
    checkIns.map((c) => ({ week: c.week, value: pick(c), date: formatDate(c.date) }));
  return (
    <div style={{ display: "grid", gap: "18px 24px", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", margin: "20px 0" }}>
      <LogTrend title="Hard enough for penetration" points={pts((c) => c.metrics.firmness)} anchors={[FIRMNESS_ANCHORS[0], FIRMNESS_ANCHORS[4]]} />
      <LogTrend title="Confidence" points={pts((c) => c.metrics.confidence)} anchors={[CONFIDENCE_ANCHORS[0], CONFIDENCE_ANCHORS[4]]} />
    </div>
  );
}
