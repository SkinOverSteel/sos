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

// Preserve the supplied text verbatim. Only style explicit credits and dates.
function SourceTitle({ title }: { title: string }) {
  const credit = title.match(/^(.+? · |.+? et al\.[, ]+|(?:NIDDK|StatPearls|CDC|FDA|AUA): )/)?.[0];
  const rest = title.slice(credit?.length ?? 0);
  return <>{credit && <span className="source-credit">{credit}</span>}
    {rest.split(/(\b(?:19|20)\d{2}\b)/).map((text, i) =>
      i % 2 ? <span key={i} className="source-year">{text}</span> : text)}
  </>;
}

export function SourcesCard({ slug, note, renderNote, annotations }: SourcesCardProps) {
  const sourceNote = articles.find(article => article.slug === slug)?.sourceNote ?? note;
  // Miami has its disclosure in the byline and never had a closing note.
  if (!sourceNote && slug !== "miami-vegas-after-dark") throw new Error(`Missing source note for ${slug}`);

  return (
    <section className="journal-sources" aria-labelledby="sources">
      <CitationLinks />
      <h2 id="sources">Sources</h2>
      <ol role="list">
        {SOURCES[slug].map(({ title, url }, index) => {
          const annotation = annotations?.[url];
          if (annotations && !annotation) throw new Error(`Missing annotation for ${slug}: ${url}`);
          const number = index + 1;
          return (
            <li id={`citation-${number}`} key={url} tabIndex={-1}>
              {/* Two labels once pointed at the same guideline. Keep old bookmarks. */}
              <span className="source-number" id={slug === "delayed-ejaculation" && number === 1 ? "citation-2" : undefined}>
                [{number}]
              </span>
              <div>
                <a className="source-title" id={annotation?.anchor} href={url}
                  target={annotation ? "_blank" : undefined} rel="noopener noreferrer">
                  <SourceTitle title={title} />
                </a>
                {annotation && <p className="source-annotation">{annotation.note}</p>}
                <a className="cite-back" hidden aria-label={`Return to reading at source ${number}`}>Return to reading ↑</a>
              </div>
            </li>
          );
        })}
      </ol>
      {sourceNote && <p className="source-disclosure">{renderNote ? renderNote(sourceNote) : sourceNote}</p>}
    </section>
  );
}
