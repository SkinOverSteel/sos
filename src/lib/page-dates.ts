/**
 * The day the words on each non-article page last changed. Feeds the sitemap's
 * lastmod and JSON-LD dateModified. An edit date, never a review date: these
 * pages have no recorded review, so they must not claim one.
 *
 * Move a date when you change what a reader sees, not for styling or metadata.
 * `npm run articles:dates` compares every entry with git.
 */
export const PAGE_DATES = {
  "/support": "2026-12-27",
  "/labs": "2026-12-16",
  "/log": "2026-12-27",
  "/prep-packet": "2026-12-27",
  "/tools": "2026-12-27",
  "/tools/erectile-function-score": "2026-12-27",
  "/tools/free-testosterone": "2026-12-27",
  "/tools/assay-grader": "2026-12-15",
  "/tools/treatment-cost": "2026-12-27",
  "/tools/appointment-sheet": "2026-12-27",
  "/guides": "2026-12-27",
  "/guides/labs-and-cost": "2026-12-27",
  "/reputation-vs-label": "2026-12-27",
  "/directory": "2026-12-27",
  "/near-me": "2026-12-27",
  "/near-me/methodology": "2026-12-27",
  "/methodology": "2026-12-27",
  "/about": "2026-12-27",
  "/series": "2026-12-22",
  "/glossary": "2026-12-22",
  "/authors": "2026-12-24",
  "/accessibility": "2026-12-22",
  "/disclosure": "2026-12-27",
  "/privacy": "2026-12-27",
} as const;

export type DatedPage = keyof typeof PAGE_DATES;
