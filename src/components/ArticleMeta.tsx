import { editorialPath } from "@/lib/site";
import { GRADES } from "@/lib/grade-definitions";
import Link from "next/link";
import { Scene } from "./Scene";
import { monthYear } from "./MomentRow";
import { moments } from "@/lib/moments";
import { articles } from "@/lib/articles";
import { isoDate } from "@/lib/dates";
import { clinicianReview, lastChanged } from "@/lib/review";
import { ReviewStatus } from "@/components/ReviewStatus";
import { EvidenceBadge, type Grade } from "@/components/EvidenceBadge";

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
  const moment = moments[slug];
  return (
    <>
      <Scene slug={slug}>
        <p className="query-kicker">{moment.query}</p>
        <h1>{moment.title}</h1>
      </Scene>
      <div className="opening journal-byline">
        <div className="review-strip">
          <GradeChip grade={a.grade} note={gradeNote?.replace(" Editorial review, not a clinician sign-off.", "")} />
          <Link prefetch={false} href="/methodology#who-reviews">
            Reviewed <time dateTime={a.reviewed} title={isoDate(a.reviewed)}>{monthYear(a.reviewed)}</time>
          </Link>
        </div>
        <p className="journal-byline__dates">By the <Link prefetch={false} href={editorialPath}>editorial desk</Link>
          {" · "}Published <time dateTime={a.published}>{isoDate(a.published)}</time>
          {changed > a.reviewed && <> · Edited <time dateTime={changed}>{isoDate(changed)}</time></>}
        </p>
        <ReviewStatus review={clinicianReview(a)} />
        <p className="journal-byline__deck">{moment.deck}</p>
        <Link className="opening-label" prefetch={false} href="/methodology#who-reviews">Editorial opening</Link>
        <p>{moment.scene}</p>
        <p className="dialogue">{moment.dialogue}</p>
      </div>
    </>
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
