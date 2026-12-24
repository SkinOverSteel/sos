import Link from "next/link";
import { isoDate } from "@/lib/dates";
import type { ClinicianReview } from "@/lib/review";

/** Who checked the article. Never implies a medical review that didn't happen. */
export function ReviewStatus({ review }: { review: ClinicianReview | null }) {
  return (
    <p className="review-status">
      {review ? (
        <>
          <strong>
            Medically reviewed by{" "}
            <Link prefetch={false} href={`/authors/${review.reviewer.slug}`}>
              {review.reviewer.name}, {review.reviewer.credentials}
            </Link>
          </strong>
          {" "}· {review.reviewer.specialty} · <time dateTime={review.date}>{isoDate(review.date)}</time>
          {review.editedSince && <span>. Edited since this review.</span>}
        </>
      ) : (
        <strong>Editorial review, no clinician credited.</strong>
      )}
      {" "}<Link prefetch={false} href="/methodology#who-reviews">How review works</Link>
    </p>
  );
}
