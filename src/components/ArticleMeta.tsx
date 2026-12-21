import { EDITORIAL, editorialPath } from "@/lib/site";
import { GRADES } from "@/lib/grade-definitions";
import { ArticleArt } from "@/components/EditorialFrame";
import { Figure } from "@/components/Figure";
import { ReadingProgress } from "@/components/ReadingProgress";
import Link from "next/link";
import { articles } from "@/lib/articles";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { plateFigures, plates } from "@/assets/brand/editorial";

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** Format an ISO date (YYYY-MM-DD) as "Jul 20, 2026", no timezone surprises. */
function fmt(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

/**
 * Instrument-voice byline under an article H1: evidence grade, who reviewed it,
 * and honest publish/review dates linking to the public standard. When a named
 * clinician has reviewed, it says so; otherwise it reads "Editorial review":
 * we never imply medical review that didn't happen.
 */
export function ArticleMeta({
  slug,
  gradeNote,
}: {
  slug: string;
  /** Optional article-specific evidence context (e.g. "the BP effect is Established, the combination is Emerging"). */
  gradeNote?: string;
}) {
  const a = articles.find((x) => x.slug === slug);
  if (!a) throw new Error(`Missing article byline: ${slug}`);

  const reviewLabel = a.reviewer
    ? `Reviewed by ${a.reviewer.name}, ${a.reviewer.credentials}`
    : "Non-clinical editorial review";

  const plate = plates[slug];
  const plateFig = plate
    ? plateFigures[slug as keyof typeof plateFigures]
    : undefined;

  return (
    <div className="journal-byline">
      <ReadingProgress />
      <p className="journal-byline__deck">{a.deck}</p>
      <p className="journal-byline__dates">By <Link href={editorialPath}>{EDITORIAL.name}</Link></p>
      <div className="article-review-band">
        <span>{a.reviewer?.url ? <a href={a.reviewer.url}>{reviewLabel}</a> : reviewLabel}</span>
        <details className="grade-context">
          <summary>What this grade means</summary>
          <p>{GRADES.find(({ grade }) => grade === a.grade)?.def}</p>
          {gradeNote && <p>{gradeNote}</p>}
          {!a.reviewer && <p>No clinician is credited with medical review of this article.</p>}
        </details>
      </div>
      <p className="journal-byline__dates">
        <span>Published <time dateTime={a.published}>{fmt(a.published)}</time></span>
        {" · "}
        <Link href="/methodology">
          How we review &rarr;
        </Link>
      </p>
      <div className="review-strip">
        <EvidenceBadge grade={a.grade} />
        <span>Last reviewed <time dateTime={a.reviewed}>{fmt(a.reviewed)}</time></span>
      </div>
      {plate && plateFig ? (
        <Figure
          src={`/editorial/${plate[0]}.webp`}
          alt={plateFig.alt}
          width={1536}
          height={plate[1]}
          caption={plateFig.caption}
        />
      ) : (
        <ArticleArt slug={slug} />
      )}
    </div>
  );
}
