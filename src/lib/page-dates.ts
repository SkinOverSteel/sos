/**
 * The day the words on each non-article page last changed. Feeds the sitemap's
 * lastmod and JSON-LD dateModified. An edit date, never a review date: these
 * pages have no recorded review, so they must not claim one.
 *
 * Move a date when you change what a reader sees, not for styling or metadata.
 * `npm run articles:dates` compares every entry with git.
 */
export const PAGE_DATES = {
  "/after-hours": "2026-12-29",
  "/tools/shim": "2026-12-30",
  "/support": "2026-12-28",
  "/labs": "2026-12-16",
  "/log": "2026-12-28",
  "/prep-packet": "2026-12-28",
  "/tools": "2026-12-31",
  "/cost-of-care": "2026-12-31",
  "/tools/erectile-function-score": "2026-12-28",
  "/tools/free-testosterone": "2026-12-30",
  "/tools/assay-grader": "2026-12-30",
  "/tools/treatment-cost": "2026-12-31",
  "/second-bill": "2026-12-31",
  "/lab-bill": "2026-12-31",
  "/prescription-price-gap": "2026-12-31",
  "/tools/appointment-sheet": "2026-12-30",
  "/guides": "2026-12-28",
  "/guides/labs-and-cost": "2026-12-28",
  "/reputation-vs-label": "2026-12-28",
  "/directory": "2026-12-31",
  "/healthcare-navigation": "2026-12-31",
  "/near-me": "2026-12-28",
  "/near-me/methodology": "2026-12-28",
  "/methodology": "2026-12-29",
  "/about": "2026-12-28",
  "/series": "2026-12-31",
  "/series/chemistry-of-desire/the-erection": "2026-12-31",
  "/series/chemistry-of-desire/somebody-new": "2026-12-31",
  "/series/chemistry-of-desire/anticipation": "2026-12-31",
  "/series/chemistry-of-desire/the-seat-beside-you": "2026-12-31",
  "/series/chemistry-of-desire/wanted-first": "2026-12-31",
  "/series/chemistry-of-desire/close-tonight": "2026-12-31",
  "/glossary": "2026-12-22",
  "/authors": "2026-12-24",
  "/accessibility": "2026-12-22",
  "/disclosure": "2026-12-28",
  "/privacy": "2026-12-29",
} as const;

export type DatedPage = keyof typeof PAGE_DATES;
