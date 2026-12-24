import Link from "next/link";
import { ReviewerProfile } from "@/components/ReviewerProfile";
import { pageMetadata, SITE_CARD } from "@/lib/page-metadata";
import { reviewers } from "@/lib/reviewers";
import { JsonLd } from "@/components/JsonLd";
import { articles } from "@/lib/articles";
import { EDITORIAL, editorialEntity, editorialPath } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() {
  return [EDITORIAL, ...reviewers].map(({ slug }) => ({ slug }));
}

const deskMetadata = {
  title: "Editorial desk",
  description: "How the Skin Over Steel editorial desk checks sources, grades evidence and credits reviewers. Browse articles by the editorial team.",
  openGraph: {
    title: "Editorial desk",
    description: "How the Skin Over Steel editorial desk checks sources, grades evidence and identifies clinical reviewers.",
    url: editorialEntity.url,
    siteName: "Skin Over Steel",
    images: [SITE_CARD],
    type: "website",
  },
  alternates: { canonical: editorialPath },
};

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  const reviewer = reviewers.find(r => r.slug === slug);
  if (!reviewer) return deskMetadata;
  const title = `${reviewer.name}, ${reviewer.credentials}`;
  return pageMetadata({
    title,
    path: `/authors/${slug}`,
    description: `${title}, reviews sexual health articles for Skin Over Steel. See the public license record, disclosures and reviewed articles.`,
  });
}

export default async function AuthorPage({ params }: Params) {
  const { slug } = await params;
  const reviewer = reviewers.find(r => r.slug === slug);
  if (reviewer) {
    return <ReviewerProfile reviewer={reviewer} articles={articles.filter(a => a.clinicianReview?.by === slug)} />;
  }
  return (
    <article className="sos-container">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        name: EDITORIAL.name,
        url: editorialEntity.url,
        mainEntity: editorialEntity,
      }} />
      <p className="sos-kicker">Non-clinical editorial review</p>
      <h1 className="sos-h1">{EDITORIAL.name}</h1>
      <p className="sos-prose">
        We write and edit the <Link href="/learn">library</Link>. We check
        each article against its sources and assign an evidence grade to the
        main finding. When a clinician reviews an article, the byline names
        them and lists their credentials.
      </p>
      <p className="sos-note" style={{ marginTop: 16 }}>
        <Link href="/methodology">How we review evidence</Link>
      </p>
      <section style={{ marginTop: 36 }}>
        <h2 className="sos-h2">Articles</h2>
        <p className="sos-prose sos-prose--base">
          Every Learn article is written and edited by the editorial desk.
        </p>
        <ul className="sos-entries">
          {articles.map((article) => (
            <li key={article.slug} className="sos-row" style={{ marginTop: 10 }}>
              <Link href={`/learn/${article.slug}`}>{article.title}</Link>
              <p className="sos-note" style={{ margin: "2px 0 0" }}>{article.section}</p>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
