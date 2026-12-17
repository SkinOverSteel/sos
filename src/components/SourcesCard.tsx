import { articles } from "@/lib/articles";
import { SOURCES } from "@/lib/sources";

type SourcesCardProps = {
  slug: string;
  note?: string;
  renderNote?: (note: string) => React.ReactNode;
};

export function SourcesCard({ slug, note, renderNote }: SourcesCardProps) {
  const sourceNote = articles.find(article => article.slug === slug)?.sourceNote ?? note;
  if (!sourceNote) throw new Error(`Missing source note for ${slug}`);

  return (
    <div className="sos-card sos-card--deep journal-sources">
      <p className="sos-kicker">Sources</p>
      <p className="sos-note">
        {SOURCES[slug].map(({ title, url }, index) => (
          <span key={url}><a href={url}>[{index + 1}] {title}</a><br /></span>
        ))}
      </p>
      <p className="sos-note">{renderNote ? renderNote(sourceNote) : sourceNote}</p>
    </div>
  );
}
