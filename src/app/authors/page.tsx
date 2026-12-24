import { pageMetadata } from "@/lib/page-metadata";
import { reviewers } from "@/lib/reviewers";
import { EDITORIAL, editorialPath } from "@/lib/site";
export const metadata = pageMetadata({
  title: "Authors",
  path: "/authors",
  description: "Meet the editorial desk behind Skin Over Steel, find its articles and see how to distinguish editorial review from clinician review.",
});

export default function Page() {
  return (
    <article className="sos-container reference-index">
      <h1 className="sos-h1">Authors</h1>
      <section>
        <h2><a href={editorialPath}>{EDITORIAL.name}</a></h2>
        <p>The desk writes and checks the library. You’ll find a clinician’s name and credentials in the byline when a clinician has reviewed an article.</p>
        <a href="/methodology#who-reviews">How review works</a>
      </section>
      {reviewers.length > 0 && <section>
        <h2>Clinician reviewers</h2>
        <ul>{reviewers.map(r => <li key={r.slug}>
          <a href={`/authors/${r.slug}`}>{r.name}, {r.credentials}</a> · {r.specialty}
        </li>)}</ul>
      </section>}
    </article>
  );
}
