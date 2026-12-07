import { evidence, situationPaths, stages, type Grade } from "@/assets/brand/signals";

export function EvidenceMark({ grade, color = "currentColor", size = 14 }: {
  grade: Grade; color?: string; size?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
      <path d={evidence[grade].path} fill="none" stroke={color} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export function StageMark({ stage }: { stage: keyof typeof stages }) {
  return (
    <svg className="stage-mark" viewBox="0 0 44 12" width="44" height="12" aria-hidden="true">
      {Object.keys(stages).map((key, i) => (
        <rect key={key} x={1 + 11 * i} y="2" width="8" height="8" stroke="currentColor" fill={stage === key ? "currentColor" : "none"} />
      ))}
    </svg>
  );
}

export function SituationMark({ kind }: { kind: keyof typeof situationPaths }) {
  return (
    <svg className={'situation-mark situation-mark--' + kind} viewBox="0 0 68 36" width="68" height="36" aria-hidden="true" fill="none" stroke="currentColor">
      <path d="M1 9V1h8m50 0h8v8M1 27v8h8m50 0h8v-8" opacity=".48" />
      <path d={situationPaths[kind]} transform="translate(3 1)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
