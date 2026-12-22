import { SOURCES } from "@/lib/sources";

export function EvidenceCite({slug, marker}: {slug: string; marker: string}) {
  const ids = marker.slice(1,-1).split(",").flatMap(range => {
    const [first,last=first] = range.split(/[–—-]/).map(Number);
    return Array.from({length:last-first+1},(_,i) => first+i);
  });
  const sources = SOURCES[slug];
  if (!ids.every(id => sources?.[id-1])) return marker;
  return <sup className="evidence-cite">
    <a href={"#citation-"+ids[0]} aria-label={"Sources "+marker}>{marker}</a>
    <span className="cite-card">
      {ids.map(id => <a key={id} href={sources[id-1].url} rel="noopener noreferrer" target="_blank">
        [{id}] {sources[id-1].title}
      </a>)}
    </span>
  </sup>;
}

export function citeText(text: string, slug?: string) {
  if (!slug || !text.includes("[")) return text;
  return text.split(/(\[\d+(?:\s*[,–—-]\s*\d+)*\])/g).map((part,i) =>
    i % 2 ? <EvidenceCite key={i} slug={slug} marker={part} /> : part);
}
