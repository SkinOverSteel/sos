/**
 * Clinicians who have agreed to be named as reviewers. Empty until a real
 * person signs on: never add a placeholder, a composite or a "pending" name.
 * docs/review/clinician-review.md lists what to collect first.
 */
export type Reviewer = {
  /** Profile URL: /authors/{slug}. */
  slug: string;
  /** Name exactly as it appears on the license. */
  name: string;
  /** Post-nominals, e.g. "MD". */
  credentials: string;
  /** Plain-language specialty, e.g. "Urology". */
  specialty: string;
  /** Public record that confirms the license (state board or NPI registry). */
  licenseUrl: string;
  /** Day we opened that record and it matched (ISO date). */
  licenseChecked: string;
  /** Financial relationships, or a sentence saying there are none. Printed on the profile. */
  disclosure: string;
  /** The clinician's own practice or faculty page. */
  profileUrl?: string;
};

export const reviewers: Reviewer[] = [];
