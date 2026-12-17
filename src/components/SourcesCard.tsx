import { articles } from "@/lib/articles";
import { SOURCES } from "@/lib/sources";

export function SourcesCard({ slug, note }: { slug: string; note?: string }) {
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
      <p className="sos-note">{sourceNote}</p>
    </div>
  );
}
