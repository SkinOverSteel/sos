import type { Metadata } from "next";
import { SITE } from "./site";

// Search-result limits. Titles are measured as rendered, with the root
// layout's "%s | Skin Over Steel" suffix. scripts/check-meta.mjs enforces
// these against the built HTML; keep the two in sync.
export const TITLE_SUFFIX = ` | ${SITE.name}`;
export const SEO_LIMITS = { titleMax: 60, descMin: 110, descMax: 160 } as const;

/**
 * The site-wide share image. A page that sets `openGraph` replaces the root
 * layout's block, image included, so every page without its own
 * opengraph-image.tsx has to name this one. Twitter falls back to it too.
 */
export const SITE_CARD = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Skin Over Steel: evidence-graded men's sexual health",
};

export type PageMetaInput = {
  /** Page title without the brand suffix (the layout template adds it). */
  title: string;
  description: string;
  /** Canonical path, e.g. "/learn/venous-leak". */
  path: string;
  type?: "website" | "article";
  /** The route has its own opengraph-image.tsx. A named image would override it. */
  ownCard?: boolean;
};

/**
 * One source for title/description: fills canonical, Open Graph and Twitter
 * so the three copies can never drift. Spread extra fields over the result
 * when a page needs more.
 */
export function pageMetadata({ title, description, path, type = "website", ownCard = false }: PageMetaInput): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: SITE.url + path, siteName: SITE.name, type, ...(ownCard ? {} : { images: [SITE_CARD] }) },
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
