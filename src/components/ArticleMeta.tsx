import { EDITORIAL, editorialPath } from "@/lib/site";
import { GRADES } from "@/lib/grade-definitions";
import { ArticleArt } from "@/components/EditorialFrame";
import { Figure } from "@/components/Figure";
import { ReadingProgress } from "@/components/ReadingProgress";
import Link from "next/link";
import { articles } from "@/lib/articles";
import { isoDate } from "@/lib/dates";
import { clinicianReview, lastChanged } from "@/lib/review";
import { ReviewStatus } from "@/components/ReviewStatus";
import { EvidenceBadge, type Grade } from "@/components/EvidenceBadge";
import { plateFigures, plates } from "@/assets/brand/editorial";

/**
 * Instrument-voice byline under an article H1: evidence grade, who reviewed it,
 * and honest publish, review and edit dates linking to the public standard. An
 * edit after the last review shows as its own date; it never moves the review.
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

  const changed = lastChanged(a);
  const plate = plates[slug];
  const plateFig = plate
    ? plateFigures[slug as keyof typeof plateFigures]
    : undefined;

  return (
    <div className="journal-byline">
      <ReadingProgress />
      <p className="journal-byline__deck">{a.deck}</p>
      <p className="journal-byline__dates">By <Link prefetch={false} href={editorialPath}>{EDITORIAL.name}</Link></p>
      <div className="review-strip">
        <GradeChip grade={a.grade} note={gradeNote} />
        <Link prefetch={false} href="/methodology">
          Last reviewed <time dateTime={a.reviewed}>{isoDate(a.reviewed)}</time>
        </Link>
        <small>Published <time dateTime={a.published}>{isoDate(a.published)}</time>
          {changed > a.reviewed && <> · Edited <time dateTime={changed}>{isoDate(changed)}</time></>}</small>
      </div>
      <ReviewStatus review={clinicianReview(a)} />
      {plate && plateFig ? (
        <Figure
          src={`/editorial/${plate[0]}.webp`}
          loading="eager"
          alt={plateFig.alt}
          width={1536}
          height={plate[1]}
          caption={plateFig.caption}
        />
      ) : (
        <ArticleArt slug={slug} priority />
      )}
    </div>
  );
}

function GradeChip({ grade, note }: { grade: Grade; note?: string }) {
  const definition = GRADES.find(item => item.grade === grade)?.def;
  return (
    <details className="grade-context">
      <summary title={definition}><EvidenceBadge grade={grade} /></summary>
      <div>
        <strong>What this grade means</strong>
        <p>{definition}</p>
        {note && <p>{note}</p>}
      </div>
    </details>
  );
}
