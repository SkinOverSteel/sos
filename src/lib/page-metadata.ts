import type { Metadata } from "next";
import { SITE } from "./site";

// Search-result limits. Titles are measured as rendered, with the root
// layout's "%s | Skin Over Steel" suffix. scripts/check-meta.mjs enforces
// these against the built HTML; keep the two in sync.
export const TITLE_SUFFIX = ` | ${SITE.name}`;
export const SEO_LIMITS = { titleMax: 60, descMin: 110, descMax: 160 } as const;

export type PageMetaInput = {
  /** Page title without the brand suffix (the layout template adds it). */
  title: string;
  description: string;
  /** Canonical path, e.g. "/learn/venous-leak". */
  path: string;
  type?: "website" | "article";
};

/**
 * One source for title/description: fills canonical, Open Graph and Twitter
 * so the three copies can never drift. Spread extra fields over the result
 * when a page needs more.
 */
export function pageMetadata({ title, description, path, type = "website" }: PageMetaInput): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: SITE.url + path, siteName: SITE.name, type },
    twitter: { card: "summary_large_image", title, description },
  };
}

/** Problems a title/description pair would show in search results. */
export function seoProblems(renderedTitle: string, description: string | undefined): string[] {
  const out: string[] = [];
  const t = renderedTitle.trim();
  const d = (description ?? "").trim();
  if (!t) out.push("title: empty");
  else if (t.length > SEO_LIMITS.titleMax) out.push(`title: ${t.length} chars > ${SEO_LIMITS.titleMax}`);
  if ((t.match(/ \| /g) ?? []).length > 1) out.push("title: more than one ' | ' separator");
  if (!d) out.push("description: missing");
  else if (d.length > SEO_LIMITS.descMax) out.push(`description: ${d.length} chars > ${SEO_LIMITS.descMax}`);
  else if (d.length < SEO_LIMITS.descMin) out.push(`description: ${d.length} chars < ${SEO_LIMITS.descMin}`);
  return out;
}

const TITLE_BUDGET = SEO_LIMITS.titleMax - TITLE_SUFFIX.length;

/** First candidate that fits the title budget once the suffix is added; else the shortest. */
export function fitTitle(candidates: string[], extra = ""): string {
  const fit = candidates.find((t) => (t + extra).length <= TITLE_BUDGET);
  return (fit ?? candidates.reduce((a, b) => (b.length < a.length ? b : a))) + extra;
}

/** head plus the longest tail that keeps the description within the limit. */
export function fitDescription(head: string, tails: string[]): string {
  const tail = tails.find((t) => (head + t).length <= SEO_LIMITS.descMax) ?? "";
  return head + tail;
}

/** Search copy for a TRT / GLP-1 city listing page. */
export function cityListingCopy(o: {
  label: string; city: string; state: string; stateName: string; count: string; page?: number;
}): { title: string; description: string } {
  const pageBit = o.page && o.page > 1 ? ` · page ${o.page}` : "";
  const title = fitTitle(
    [`${o.label} in ${o.city}, ${o.state}`, `${o.label}, ${o.city} ${o.state}`, `${o.city}, ${o.state} ${o.label}`,
      // Very long place names: drop to the leading keyword ("TRT", "GLP-1").
      `${o.city}, ${o.state}: ${o.label.split(" ")[0]}`],
    pageBit,
  );
  const description = fitDescription(`${o.label} in ${o.city}, ${o.stateName}: ${o.count}.`, [
    " From public registries, with sources, confidence tiers and member-reported price ranges.",
    " From public registries, with sources, confidence tiers and member prices.",
    " From public registries, with sources and confidence tiers.",
    " From public registries.",
  ]);
  return { title, description };
}
