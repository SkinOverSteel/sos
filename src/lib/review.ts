import type { Article } from "@/lib/articles";
import { reviewers, type Reviewer } from "@/lib/reviewers";

type Dated = Pick<Article, "published" | "reviewed" | "updated">;

/** Latest day anything a reader sees changed. Feeds dateModified and the sitemap. */
export function lastChanged({ published, reviewed, updated = "" }: Dated): string {
  return latest(published, reviewed, updated);
}

/** The most recent of several ISO days. */
export function latest(...days: string[]): string {
  return [...days].sort().at(-1)!;
}

export type ClinicianReview = {
  reviewer: Reviewer;
  date: string;
  /** The wording changed after the sign-off, so the byline has to say so. */
  editedSince: boolean;
};

/**
 * The named clinician sign-off on an article, or null for editorial review
 * only. An unknown reviewer stops the build: a byline can only name someone
 * whose license is on record in reviewers.ts.
 */
export function clinicianReview(
  article: Pick<Article, "slug" | "updated" | "clinicianReview">,
  registry: Reviewer[] = reviewers,
): ClinicianReview | null {
  const signOff = article.clinicianReview;
  if (!signOff) return null;
  const reviewer = registry.find(r => r.slug === signOff.by);
  if (!reviewer) throw new Error(`${article.slug}: unknown clinician reviewer "${signOff.by}"`);
  return { reviewer, date: signOff.date, editedSince: (article.updated ?? "") > signOff.date };
}
