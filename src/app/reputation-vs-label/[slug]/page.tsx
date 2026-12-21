import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import * as cabergoline from "@/app/learn/cabergoline/Article";
import * as arimidex from "@/app/learn/arimidex/Article";
import * as clomid from "@/app/learn/clomid/Article";
import * as pregnyl from "@/app/learn/pregnyl/Article";
import * as marinol from "@/app/learn/marinol/Article";
import * as epidiolex from "@/app/learn/epidiolex/Article";
import * as provigil from "@/app/learn/provigil/Article";
import * as lyrica from "@/app/learn/lyrica/Article";
import * as xanax from "@/app/learn/xanax/Article";
import * as ambien from "@/app/learn/ambien/Article";
import * as depoTestosterone from "@/app/learn/depo-testosterone/Article";
import * as genotropin from "@/app/learn/genotropin/Article";
import * as cialis from "@/app/learn/cialis/Article";
import * as vyleesi from "@/app/learn/vyleesi/Article";
import * as suboxone from "@/app/learn/suboxone/Article";
import * as vivitrol from "@/app/learn/vivitrol/Article";
import * as xyrem from "@/app/learn/xyrem/Article";
import * as methamphetamine from "@/app/learn/methamphetamine/Article";
import * as spravato from "@/app/learn/spravato/Article";
import * as viagra from "@/app/learn/viagra/Article";
import { JsonLd } from "@/components/JsonLd";
import { Prose } from "@/components/Prose";
import { published } from "@/lib/reputation-vs-label/registry";
import { editorialEntity, editorialPath, SITE } from "@/lib/site";
import { EntryMeta } from "../EntryMeta";

const articles = {
  cabergoline,
  arimidex,
  clomid,
  pregnyl,
  spravato, viagra, xyrem, methamphetamine,
  marinol,
  epidiolex,
  provigil,
  lyrica,
  xanax,
  ambien,
  "depo-testosterone": depoTestosterone,
  genotropin,
  cialis,
  vyleesi,
  suboxone,
  vivitrol,
};
type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return published.map(({ slug }) => ({ slug }));
}

async function lookup({ params }: Props) {
  const { slug } = await params;
  const entry = published.find((item) => item.slug === slug);
  if (!entry) notFound();
  return { entry, article: articles[entry.slug], path: `/reputation-vs-label/${slug}` };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { entry, article, path } = await lookup(props);
  const seoTitle = entry.seoTitle ?? article.title;
  // Pad very short label summaries so the snippet clears ~110 chars.
  const description = entry.labelTruth.length < 110
    ? `${entry.labelTruth} Compare its reputation with the FDA label.`
    : entry.labelTruth;
  return {
    title: seoTitle,
    description,
    alternates: { canonical: path },
    openGraph: { title: seoTitle, description, url: SITE.url + path, type: "article" },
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
        author: editorialEntity, lastReviewed: reviewed, citation,
      }} />
      <header className="grid gap-4">
        <nav aria-label="Breadcrumb" className="sos-note">
          <Link href="/learn">Learn</Link> › <Link href="/reputation-vs-label">Reputation vs. Label</Link>
        </nav>
        <h1 className="sos-h1">{title}</h1>
        <p className="sos-kicker">{entry.brand} · {entry.generic}</p>
        <EntryMeta entry={entry} />
        <p className="sos-note">
          <Link href={editorialPath}>Non-clinical editorial review</Link> {reviewed} · Label verified {entry.lastVerified} · <Link href="/methodology">How we grade</Link>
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
      <Link className="sos-note" href="/reputation-vs-label#miami-after-hours">Read Miami After Hours →</Link>
    </article>
  );
}
