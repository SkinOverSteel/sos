import Image from "next/image";
import { EditorialFrame } from "@/components/EditorialFrame";
import { ReadingProgress } from "@/components/ReadingProgress";
import Link from "next/link";
import { articles } from "@/lib/articles";
import { EvidenceBadge } from "@/components/EvidenceBadge";

const plates: Record<string, [string, number]> = {
  "training-for-erections": ["flow", 335],
  "ed-workup": ["walls", 388],
  "read-your-labs": ["blood", 287],
};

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
  /** Optional nuance shown on hover over the grade badge (e.g. "the BP effect is Established, the combination is Emerging"). */
  gradeNote?: string;
}) {
  const a = articles.find((x) => x.slug === slug);
  if (!a) return null;

  const plate = plates[slug];
  const reviewLabel = a.reviewer
    ? `Medically reviewed by ${a.reviewer.name}, ${a.reviewer.credentials}`
    : "Editorial review";

  return (
    <div className="journal-byline">
      <ReadingProgress />
      <p className="journal-byline__deck">{a.deck}</p>
      <div className="article-review-band">
        <EvidenceBadge grade={a.grade} title={gradeNote} />
        <span>{reviewLabel}</span>
      </div>
      <p className="journal-byline__dates">
        <span>Published <time dateTime={a.published}>{fmt(a.published)}</time></span>
        {" · "}
        <span>Last reviewed <time dateTime={a.reviewed}>{fmt(a.reviewed)}</time></span>
        {" · "}
        <Link href="/methodology">
          How we review &rarr;
        </Link>
      </p>
      {plate ? (
        <Image className="engraved-plate" src={`/editorial/${plate[0]}.webp`} width={1536} height={plate[1]} unoptimized alt="" />
      ) : (
        <EditorialFrame frame={
          a.grade === "high-risk" ? "skin" :
          a.section === "Treatment & pharmacology" ? "hands" :
          a.section === "Why it matters" ? "profile" :
          a.section === "Choosing care" ? "linen" : "neck"
        } />
      )}
    </div>
  );
}
