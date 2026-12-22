import { SITE, editorialEntity } from "@/lib/site";
import { articleCount, articles, type Reviewer } from "@/lib/articles";
import { SOURCES } from "@/lib/sources";
import { liveTools } from "@/lib/tools";
import { CATEGORY_LABELS, CATEGORY_ORDER, rankedByCategory } from "@/lib/providers";

/**
 * Stable @id for the site's Organization node. The node itself is emitted once,
 * site-wide, by siteJsonLd() in the root layout; article schema references it by
 * @id so Google merges every page's markup into one connected entity graph.
 */
export const ORG_ID = `${SITE.url}/#org`;
const ORG_REF = { "@id": ORG_ID } as const;

/**
 * Site-level entity graph (Organization + WebSite), rendered once in the root
 * layout so it appears on every page. Gives search engines and LLMs a single,
 * canonical entity to attach the whole site to.
 *
 * Deliberately omitted for now:
 *  - WebSite `potentialAction` SearchAction: no /search results page exists yet;
 *    we don't advertise a sitelinks searchbox we can't serve.
 */
export function siteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG_ID,
        name: SITE.name,
        alternateName: "SOS",
        url: SITE.url,
        logo: {
          "@type": "ImageObject",
          "@id": `${SITE.url}/#logo`,
          url: `${SITE.url}/logo.png`,
          contentUrl: `${SITE.url}/logo.png`,
          width: 512,
          height: 512,
          caption: SITE.name,
        },
        image: { "@id": `${SITE.url}/#logo` },
        slogan: SITE.tagline,
        description: SITE.description,
        knowsAbout: [
          "Erectile dysfunction",
          "Erectile function",
          "Testosterone",
          "Testosterone replacement therapy",
          "Men's sexual health",
          "Peyronie's disease",
          "Premature ejaculation",
          "PDE5 inhibitors",
        ],
        foundingDate: "2008",
        sameAs: ["https://github.com/SkinOverSteel"],
        correctionsPolicy: `${SITE.url}/methodology#corrections`,
        ethicsPolicy: `${SITE.url}/methodology#ethics`,
        actionableFeedbackPolicy: `${SITE.url}/methodology`,
        publishingPrinciples: `${SITE.url}/methodology`,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE.url}/#website`,
        name: SITE.name,
        alternateName: "SOS",
        url: SITE.url,
        slogan: SITE.tagline,
        description: SITE.description,
        publisher: ORG_REF,
        inLanguage: "en-US",
      },
    ],
  };
}

/**
 * Who reviewed the piece. A named clinician when one exists; otherwise an
 * honest org-level editorial review pointing at the public standard.
 * We never synthesize a fake individual reviewer.
 */
function reviewedBy(reviewer?: Reviewer | null) {
  if (reviewer) {
    return {
      "@type": "Person",
      name: reviewer.name,
      jobTitle: reviewer.credentials,
      ...(reviewer.url ? { url: reviewer.url } : {}),
    };
  }
  return editorialEntity;
}

/**
 * Merge authorship + review E-E-A-T fields into a page's base MedicalWebPage
 * JSON-LD, sourced from the article record so dates/reviewer stay consistent
 * with the visible byline. Pass the page's slug; page-specific fields
 * (`about`, `@type`, `name`, `description`) come from `base`.
 *
 * `author`/`publisher` reference the site Organization node by @id (see
 * siteJsonLd), so each article connects to the one canonical entity.
 */
export function withReview<T extends Record<string, unknown>>(base: T, slug: string) {
  const a = articles.find((x) => x.slug === slug);
  if (!a) return base;
  const related = articles
    .filter((x) => x.slug !== a.slug && x.section === a.section)
    .slice(0, 4)
    .map((x) => `${SITE.url}/learn/${x.slug}`);
  // The article's own Sources section, mirrored into schema.org `citation` so
  // the evidence base is machine-readable for search and AI agents (YMYL
  // E-E-A-T). Sourced from src/lib/sources.ts; e2e/citations.spec.ts asserts
  // these match the visible links, so the two can't drift.
  const citation = (SOURCES[slug] ?? []).map((c) => ({
    "@type": "CreativeWork",
    name: c.title,
    url: c.url,
  }));
  const attribution = {
    datePublished: a.published,
    dateModified: a.reviewed,
    reviewedBy: reviewedBy(a.reviewer),
    author: editorialEntity,
    publisher: ORG_REF,
  };
  return {
    ...base,
    ...attribution,
    mainEntity: {
      "@type": "Article",
      "@id": SITE.url + "/learn/" + slug + "#article",
      headline: a.title,
      description: a.summary,
      ...attribution,
    },
    inLanguage: "en-US",
    lastReviewed: a.reviewed,
    isPartOf: { "@type": "CollectionPage", name: "Learn", url: `${SITE.url}/learn` },
    ...(related.length ? { relatedLink: related } : {}),
    ...(citation.length ? { citation } : {}),
  };
}

/**
 * CollectionPage + ItemList for the /learn hub. Lists every article with its
 * evidence grade, section, and review date so search engines see the full
 * catalog topology in one shot.
 */
export function learnHubJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Learn",
    url: `${SITE.url}/learn`,
    description:
      "Evidence-graded men's sexual-health education: the Open Floor. Every claim carries a visible evidence grade.",
    isPartOf: { "@id": `${SITE.url}/#website` },
    publisher: ORG_REF,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: articleCount,
      itemListElement: articles.map((a, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${SITE.url}/learn/${a.slug}`,
        name: a.title,
      })),
    },
  };
}

/**
 * CollectionPage + ItemList for the /tools hub. Lists every live interactive
 * tool so search engines can discover and potentially carousel them.
 */
export function toolsHubJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Tools",
    url: `${SITE.url}/tools`,
    description:
      "Private, browser-only self-assessment tools for men's sexual health. Nothing is stored or transmitted.",
    isPartOf: { "@id": `${SITE.url}/#website` },
    publisher: ORG_REF,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: liveTools.length,
      itemListElement: liveTools.map((t, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${SITE.url}/tools/${t.slug}`,
        name: t.title,
      })),
    },
  };
}

/**
 * CollectionPage + ItemList for the /directory hub. Lists gate-passing
 * providers grouped by category, ranked by trust score, so search engines
 * see the directory structure with no rendering.
 */
export function directoryHubJsonLd() {
  const items: { "@type": string; position: number; url: string; name: string }[] = [];
  let pos = 1;
  for (const cat of CATEGORY_ORDER) {
    for (const p of rankedByCategory(cat)) {
      items.push({
        "@type": "ListItem",
        position: pos++,
        url: `${SITE.url}/directory#${p.slug}`,
        name: `${p.name} — ${CATEGORY_LABELS[cat]}`,
      });
    }
  }
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Find a provider",
    url: `${SITE.url}/directory`,
    description:
      "Compare licensed telemedicine providers and compounding pharmacies by published criteria.",
    isPartOf: { "@id": `${SITE.url}/#website` },
    publisher: ORG_REF,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items,
    },
  };
}
