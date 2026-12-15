import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { EDITORIAL, editorialEntity, editorialPath } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() {
  return [{ slug: EDITORIAL.slug }];
}

export const metadata = {
  title: "Editorial desk",
  description: "How the Skin Over Steel editorial desk checks sources, grades evidence and identifies clinical reviewers.",
  openGraph: {
    title: "Editorial desk",
    description: "How the Skin Over Steel editorial desk checks sources, grades evidence and identifies clinical reviewers.",
    url: editorialEntity.url,
    siteName: "Skin Over Steel",
    type: "website",
  },
  alternates: { canonical: editorialPath },
};

export default function EditorialProfile() {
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
      <Link href="/methodology">How we review evidence</Link>
    </article>
  );
}
