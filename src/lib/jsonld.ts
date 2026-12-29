import { SITE, editorialEntity } from "@/lib/site";
import { momentGroups } from "./moment-groups";
import { moments } from "./moments";
import { articles } from "@/lib/articles";
import { related } from "@/lib/related";
import { DIRECTORY_CHANGED, LIBRARY_CHANGED } from "@/lib/last-modified";
import { PAGE_DATES } from "@/lib/page-dates";
import { clinicianReview, lastChanged } from "@/lib/review";
import type { Reviewer } from "@/lib/reviewers";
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
          "Men’s sexual health",
          "Peyronie’s disease",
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

/** A clinician reviewer as a Person whose @id is their public profile page. */
export function reviewerEntity(reviewer: Reviewer) {
  const url = `${SITE.url}/authors/${reviewer.slug}`;
  return {
    "@type": "Person",
    "@id": `${url}#person`,
    name: reviewer.name,
    honorificSuffix: reviewer.credentials,
    jobTitle: reviewer.specialty,
    url,
    sameAs: [reviewer.licenseUrl, ...(reviewer.profileUrl ? [reviewer.profileUrl] : [])],
  };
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
  // The same curated list the reader sees under "Continue reading".
  const relatedLink = (related[slug] ?? []).map((target) => `${SITE.url}/learn/${target}`);
  // Who reviewed it: a named clinician when one has signed off, otherwise the
  // editorial desk. lastReviewed is always the date of that same review.
  const clinician = clinicianReview(a);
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
    dateModified: lastChanged(a),
    reviewedBy: clinician ? reviewerEntity(clinician.reviewer) : editorialEntity,
    author: editorialEntity,
    publisher: ORG_REF,
  };
  return {
    audience: { "@type": "Patient" },
    ...base,
    ...attribution,
    mainEntity: {
      "@type": "Article",
      "@id": SITE.url + "/learn/" + slug + "#article",
      headline: a.title,
      description: a.summary,
      image: `${SITE.url}/learn/${slug}/opengraph-image`,
      ...attribution,
    },
    inLanguage: "en-US",
    lastReviewed: clinician?.date ?? a.reviewed,
    isPartOf: { "@type": "CollectionPage", name: "Learn", url: `${SITE.url}/learn` },
    ...(relatedLink.length ? { relatedLink } : {}),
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
    dateModified: LIBRARY_CHANGED,
    description:
      "Evidence-graded education on men’s sexual and everyday health: the Open Floor. Every claim carries a visible evidence grade.",
    isPartOf: { "@id": `${SITE.url}/#website` },
    publisher: ORG_REF,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: momentGroups.length,
      itemListElement: momentGroups.map(({ id, name, slugs }, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name,
        url: `${SITE.url}/learn#${id}`,
        item: {
          "@type": "ItemList",
          "@id": `${SITE.url}/learn#${id}`,
          name,
          numberOfItems: slugs.length,
          itemListElement: slugs.map((slug, j) => ({
            "@type": "ListItem",
            position: j + 1,
            name: moments[slug].title,
            url: `${SITE.url}/learn/${slug}`,
          })),
        },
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
    dateModified: PAGE_DATES["/tools"],
    description:
      "Private self-assessment tools for men’s sexual health. They run in the browser and send nothing. Some results are saved in that browser.",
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
    name: "Compare providers",
    url: `${SITE.url}/directory`,
    dateModified: DIRECTORY_CHANGED,
    description:
      "Compare licensed telemedicine providers and pharmacies by published criteria.",
    isPartOf: { "@id": `${SITE.url}/#website` },
    publisher: ORG_REF,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items,
    },
  };
}
