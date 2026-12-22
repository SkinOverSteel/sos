import { GRADES } from "@/lib/grade-definitions";
import { EvidenceBadge } from "./EvidenceBadge";

export function GradeKey() {
  return <details className="grade-key">
    <summary>Evidence grades</summary>
    <dl>{GRADES.map(({grade,def}) => <div key={grade}>
      <dt><EvidenceBadge grade={grade} /></dt>
      <dd id={`grade-definition-${grade}`}>{def}</dd>
    </div>)}</dl>
  </details>;
}
