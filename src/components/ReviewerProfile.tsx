import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import type { Article } from "@/lib/articles";
import { isoDate } from "@/lib/dates";
import { reviewerEntity } from "@/lib/jsonld";
import type { Reviewer } from "@/lib/reviewers";

/** Public record of a clinician reviewer: license, disclosures and sign-offs. */
export function ReviewerProfile({ reviewer, articles }: { reviewer: Reviewer; articles: Article[] }) {
  const entity = reviewerEntity(reviewer);
  return (
    <article className="sos-container reference-index">
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "ProfilePage",
        name: reviewer.name, url: entity.url, mainEntity: entity,
      }} />
      <p className="sos-kicker">Clinician reviewer</p>
      <h1 className="sos-h1">{reviewer.name}, {reviewer.credentials}</h1>
      <p>{reviewer.specialty}</p>
      <section>
        <h2 className="sos-h2">License</h2>
        <p>
          <a href={reviewer.licenseUrl} target="_blank" rel="noopener noreferrer">Public license record</a>,
          checked <time dateTime={reviewer.licenseChecked}>{isoDate(reviewer.licenseChecked)}</time>.
        </p>
        {reviewer.profileUrl && (
          <p><a href={reviewer.profileUrl} target="_blank" rel="noopener noreferrer">Professional profile</a></p>
        )}
      </section>
      <section>
        <h2 className="sos-h2">Disclosures</h2>
        <p>{reviewer.disclosure}</p>
        <p><Link prefetch={false} href="/methodology#who-reviews">How review works</Link></p>
      </section>
      <section>
        <h2 className="sos-h2">Reviewed articles</h2>
        <ul className="sos-entries">
          {articles.map(a => (
            <li key={a.slug} className="sos-row">
              <Link prefetch={false} href={`/learn/${a.slug}`}>{a.title}</Link>
              {a.clinicianReview && <> · <time dateTime={a.clinicianReview.date}>{isoDate(a.clinicianReview.date)}</time></>}
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
