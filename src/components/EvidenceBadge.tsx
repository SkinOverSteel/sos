import { evidence, type Grade } from "@/assets/brand/signals";
import { EvidenceMark } from "@/components/graphics/Signals";

export type { Grade } from "@/assets/brand/signals";

export function EvidenceBadge({ grade, title }: { grade: Grade; title?: string }) {
  const { label, token } = evidence[grade];
  return (
    <span
      role="img"
      aria-label={label}
      aria-describedby={`grade-definition-${grade}`}
      className="sos-badge evidence-badge"
      style={{ color: `var(${token})` }}
      title={title}
    >
      <EvidenceMark grade={grade} />
      {label}
    </span>
  );
}
