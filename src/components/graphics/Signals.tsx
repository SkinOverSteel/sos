import { Icon } from "./Icon";
import { evidence, situationPaths, stages, type Grade } from "@/assets/brand/signals";

export function EvidenceMark({ grade, color = "currentColor", size = 11 }: {
  grade: Grade; color?: string; size?: number;
}) {
  return (
    <Icon className="evidence-mark" size={size} color={color}>
      {/* Keep the original 16-unit curves for pixel-identical clinician printouts. */}
      <g transform="scale(1.5)" strokeWidth="1">
        {grade === "emerging" && <path d="M8 2a6 6 0 0 0 0 12Z" fill={color} stroke="none" />}
        <path d={evidence[grade].path} fill={grade === "anecdote" || grade === "high-risk" ? color : "none"} />
      </g>
    </Icon>
  );
}

export function StageMark({ stage }: { stage: keyof typeof stages | "urgent" | "directory" }) {
  const paths = {
    understand: "M3 5q4-2 9 1 5-3 9-1v14q-4-2-9 1-5-3-9-1zM12 6v14",
    measure: "M6 3h12M8 3v7L3 19q-1 2 2 2h14q3 0 2-2l-5-9V3M6 14h12",
    care: "M18.5 9c0 5-6.5 12-6.5 12S5.5 14 5.5 9a6.5 6.5 0 1 1 13 0zM14.5 9a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z",
    urgent: situationPaths.urgent,
    directory: "M5 3h15v18H5zM3 7h4M3 12h4M3 17h4M15 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM9 17a4 4 0 0 1 8 0",
    track: "M3 4v16h18M6 15l4-5 4 2 6-7",
  };
  return <Icon className="stage-mark"><path d={paths[stage]} /></Icon>;
}

export function SituationMark({ kind }: { kind: keyof typeof situationPaths }) {
  return (
    <Icon className={`situation-mark situation-mark--${kind}`}>
      <path d={situationPaths[kind]} />
    </Icon>
  );
}
