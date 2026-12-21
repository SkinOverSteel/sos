import { evidence, situationPaths, stages, type Grade } from "@/assets/brand/signals";

export function EvidenceMark({ grade, color = "currentColor", size = 11 }: {
  grade: Grade; color?: string; size?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
      {grade === "emerging" && <path d="M8 2a6 6 0 0 0 0 12Z" fill={color} />}
      <path d={evidence[grade].path} fill={grade === "anecdote" || grade === "high-risk" ? color : "none"} stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export function StageMark({ stage }: { stage: keyof typeof stages | "urgent" }) {
  const paths = {
    understand: "M3 5q4-2 9 1 5-3 9-1v14q-4-2-9 1-5-3-9-1zM12 6v14",
    measure: "M6 3h12M8 3v7L3 19q-1 2 2 2h14q3 0 2-2l-5-9V3M6 14h12",
    care: "M18.5 9c0 5-6.5 12-6.5 12S5.5 14 5.5 9a6.5 6.5 0 1 1 13 0zM14.5 9a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z",
    urgent: "M12 3 22 21H2zM12 9v5m0 3v.25",
    track: "M3 4v16h18M6 15l4-5 4 2 6-7",
  };
  return <svg className="stage-mark" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[stage]} /></svg>;
}

export function SituationMark({ kind }: { kind: keyof typeof situationPaths }) {
  return (
    <svg className={'situation-mark situation-mark--' + kind} viewBox="0 0 68 36" width="68" height="36" aria-hidden="true" fill="none" stroke="currentColor">
      <path d="M1 9V1h8m50 0h8v8M1 27v8h8m50 0h8v-8" opacity=".48" />
      <path d={situationPaths[kind]} transform="translate(3 1)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
