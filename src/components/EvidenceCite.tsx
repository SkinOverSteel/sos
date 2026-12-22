import { useId } from "react";
import { SOURCES } from "@/lib/sources";

const publishers: Record<string, string> = {
  "pubmed.ncbi.nlm.nih.gov": "PubMed",
  "pmc.ncbi.nlm.nih.gov": "PubMed Central",
  "dailymed.nlm.nih.gov": "DailyMed",
  "journals.lww.com": "Wolters Kluwer",
  "accessdata.fda.gov": "US Food and Drug Administration",
  "niaaa.nih.gov": "National Institute on Alcohol Abuse and Alcoholism",
  "poison.org": "Poison Control",
  "uroweb.org": "European Association of Urology",
  "endocrine.org": "Endocrine Society",
  "niddk.nih.gov": "National Institute of Diabetes and Digestive and Kidney Diseases",
  "medlineplus.gov": "MedlinePlus",
  "fda.gov": "US Food and Drug Administration",
  "cdc.gov": "Centers for Disease Control and Prevention",
  "auanet.org": "American Urological Association",
};

export function EvidenceCite({slug, marker}: {slug: string; marker: string}) {
  const anchor = "cite-" + useId();
  const ids = marker.slice(1,-1).split(",").flatMap(range => {
    const [first,last=first] = range.split(/[–—-]/).map(Number);
    return Array.from({length:last-first+1},(_,i) => first+i);
  });
  const sources = SOURCES[slug];
  if (!ids.length || !ids.every(id => sources?.[id-1])) return marker;
  return <sup className="evidence-cite">
    <a id={anchor} href={"#citation-"+ids[0]} data-citations={ids.join(" ")}
      aria-describedby={anchor+"-card"} aria-label={"Sources "+marker}>{marker}</a>
    <span id={anchor+"-card"} className="cite-card">
      {ids.map(id => {
        const {url,title} = sources[id-1];
        const host = new URL(url).hostname.replace(/^www\./, "");
        return <a key={id} href={url} rel="noopener noreferrer" target="_blank">
          {title}<small className="block">{publishers[host] ?? host} ↗</small>
        </a>;
      })}
    </span>
  </sup>;
}

export function citeText(text: string, slug?: string) {
  if (!slug || !text.includes("[")) return text;
  return text.split(/(\[\d+(?:\s*[,–—-]\s*\d+)*\])/g).map((part,i) =>
    i % 2 ? <EvidenceCite key={i} slug={slug} marker={part} /> : part);
}
