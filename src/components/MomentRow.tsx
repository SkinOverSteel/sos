import type { Article } from "@/lib/articles";
import { EvidenceBadge } from "./EvidenceBadge";
import { moments } from "@/lib/moments";

export function monthYear(day: string) {
  return new Date(day).toLocaleDateString("en-US", {month: "short", year: "numeric", timeZone: "UTC"});
}

export function MomentRow({article, index}: {article: Article; index?: number}) {
  const { slug, grade, reviewed } = article;
  const { title, deck } = moments[slug];
  return (
    <a className="moment-row" href={`/learn/${slug}`}>
      {index !== undefined && <span className="night-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>}
      <span className="moment-text"><span>{title}</span><small>{deck}</small></span>
      <span className="moment-meta">
        <EvidenceBadge grade={grade} />
        <time dateTime={reviewed}>Reviewed {monthYear(reviewed)}</time>
      </span>
    </a>
  );
}
