import { CitationLinks } from "./CitationLinks";
import { articles } from "@/lib/articles";
import { SOURCES } from "@/lib/sources";

type SourcesCardProps = {
  slug: string;
  annotations?: Record<string, { anchor: string; note: string }>;
  note?: string;
  renderNote?: (note: string) => React.ReactNode;
};

export function SourceLink({ anchor, children }: { anchor: string; children: string }) {
  return (
    <a href={`#${anchor}`} aria-label={`Source ${children.slice(1, -1)}`} style={{ fontSize: "0.8em", verticalAlign: "super" }}>
      {children}
    </a>
  );
}

export function SourcesCard({ slug, note, renderNote, annotations }: SourcesCardProps) {
  const sourceNote = articles.find(article => article.slug === slug)?.sourceNote ?? note;
  if (!sourceNote) throw new Error(`Missing source note for ${slug}`);

  return (
    <div className="sos-card sos-card--deep journal-sources">
      <CitationLinks />
      <p className="sos-kicker">Sources</p>
      {annotations ? (
        <ul className="sos-note" style={{ listStyle: "none", padding: 0, display: "grid", gap: "14px" }}>
          {SOURCES[slug].map(({ title, url }, index) => {
            const annotation = annotations[url];
            if (!annotation) throw new Error(`Missing annotation for ${slug}: ${url}`);
            return (
              <li id={"citation-"+(index+1)} key={url} style={{ scrollMarginTop: "100px" }}>
                <a id={annotation.anchor} href={url} target="_blank" rel="noopener noreferrer">[{index + 1}] {title}</a>. {annotation.note} <BackLink number={index+1} />
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="sos-note">
          {SOURCES[slug].map(({ title, url }, index) => (
            <span key={url} id={"citation-"+(index+1)}><a href={url}>[{index + 1}] {title}</a> <BackLink number={index+1} /></span>
          ))}
        </p>
      )}
      <p className="sos-note">{renderNote ? renderNote(sourceNote) : sourceNote}</p>
    </div>
  );
}

export function BackLink({ number }: { number: number }) {
  return <a hidden className="cite-back" aria-label={`Back to first citation of source ${number}`}>↑</a>;
}
