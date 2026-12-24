import { SITE_CARD } from "@/lib/page-metadata";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { Prose } from "@/components/Prose";
import { published } from "@/lib/reputation-vs-label/registry";
import { editorialEntity, editorialPath, SITE } from "@/lib/site";
import { EntryMeta } from "../EntryMeta";
import { spotlightChanged, spotlights } from "../spotlights";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return published.map(({ slug }) => ({ slug }));
}

async function lookup({ params }: Props) {
  const { slug } = await params;
  const entry = published.find((item) => item.slug === slug);
  if (!entry) notFound();
  return { entry, article: spotlights[entry.slug], path: `/reputation-vs-label/${slug}` };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { entry, article, path } = await lookup(props);
  return {
    title: entry.searchTitle ?? article.title,
    description: entry.searchDescription ?? entry.labelTruth,
    alternates: { canonical: path },
    openGraph: { title: article.title, description: entry.labelTruth, url: SITE.url + path, siteName: SITE.name, type: "article", images: [SITE_CARD] },
  };
}

export default async function Spotlight(props: Props) {
  const { entry, article: { title, reviewed, sources, Reputation, Label, Verdict }, path } = await lookup(props);
  const citation = [
    { name: `DailyMed · ${entry.brand} US prescribing information`, url: `https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=${entry.dailymedSetId}` },
    ...sources,
  ];
  return (
    <article className="sos-container grid grid-cols-1 gap-8">
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "MedicalWebPage",
        name: title, url: SITE.url + path, description: entry.labelTruth,
        about: { "@type": "Drug", name: entry.brand, nonProprietaryName: entry.generic },
        audience: { "@type": "Patient" }, inLanguage: "en-US",
        author: editorialEntity, reviewedBy: editorialEntity, publisher: { "@id": SITE.url + "/#org" },
        lastReviewed: reviewed, dateModified: spotlightChanged(entry),
        isPartOf: { "@type": "CollectionPage", name: "Reputation vs. Label", url: SITE.url + "/reputation-vs-label" },
        citation: citation.map(({ name, url }) => ({ "@type": "CreativeWork", name, url })),
      }} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Learn", item: SITE.url + "/learn" },
          { "@type": "ListItem", position: 2, name: "Reputation vs. Label", item: SITE.url + "/reputation-vs-label" },
          { "@type": "ListItem", position: 3, name: title },
        ],
      }} />
      <header className="grid gap-4">
        <nav aria-label="Breadcrumb" className="sos-note">
          <Link prefetch={false} href="/learn">Learn</Link> › <Link prefetch={false} href="/reputation-vs-label">Reputation vs. Label</Link>
        </nav>
        <h1 className="sos-h1">{title}</h1>
        <p className="sos-kicker">{entry.brand} · {entry.generic}</p>
        <EntryMeta entry={entry} />
        <p className="sos-note">
          <Link prefetch={false} href={editorialPath}>Non-clinical editorial review</Link> {reviewed} · Label verified {entry.lastVerified} · <Link prefetch={false} href="/methodology">How we grade</Link>
        </p>
      </header>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <section className="sos-card sos-card--deep flex flex-col items-start gap-4">
          <h2 className="sos-h2">The reputation</h2>
          <Prose><strong>{entry.reputation}</strong></Prose>
          <Reputation />
        </section>
        <section className="sos-card flex flex-col items-start gap-4">
          <h2 className="sos-h2">The label</h2>
          <Prose><strong>{entry.labelTruth}</strong></Prose>
          <Label />
        </section>
      </div>
      <section className="grid gap-4 max-w-prose">
        <h2 className="sos-h2">The verdict</h2>
        <Verdict />
      </section>
      <section className="grid gap-4 max-w-prose">
        <h2 className="sos-h2">Sources</h2>
        <ol className="grid gap-3">
          {citation.map(({ name, url }, i) => <li key={url}><a href={url}>[{i + 1}] {name}</a></li>)}
        </ol>
      </section>
      <Link prefetch={false} className="sos-note" href="/reputation-vs-label#miami-after-hours">Read Miami After Hours →</Link>
    </article>
  );
}
