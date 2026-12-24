import { PAGE_DATES } from "@/lib/page-dates";
import Link from "next/link";
import { notFound } from "next/navigation";
import { topics, topicPath } from "@/lib/topics";
import { articles } from "@/lib/articles";
import { SITE } from "@/lib/site";
import { pageMetadata } from "@/lib/page-metadata";
import { JsonLd } from "@/components/JsonLd";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import "./topic.css";

type Props = { params: Promise<{ topic: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => topics.map(t => ({ topic: t.slug }));

async function readTopic(params: Props["params"]) {
  const {topic} = await params;
  return topics.find(t => t.slug === topic) ?? notFound();
}

export async function generateMetadata({params}: Props) {
  const t = await readTopic(params);
  return pageMetadata({ title: t.title, description: t.description, path: topicPath(t) });
}

export default async function TopicPage({params}: Props) {
  const t = await readTopic(params);
  const [heading, detail, path, label] = t.preparation;
  const reading = t.articles.map(slug => {
    const entry = articles.find(a => a.slug === slug);
    if (!entry) throw new Error("Missing topic article " + slug);
    return entry;
  });
  return <article className="sos-container topic">
    <JsonLd data={{
      "@context": "https://schema.org", "@type": "CollectionPage",
      name: t.title, url: SITE.url + topicPath(t), description: t.description,
      dateModified: PAGE_DATES["/guides"], inLanguage: "en-US",
      isPartOf: { "@id": SITE.url + "/#website" }, publisher: { "@id": SITE.url + "/#org" },
      mainEntity: { "@type": "ItemList", itemListElement: reading.map((a, i) => ({
        "@type": "ListItem", position: i+1, name: a.title, url: SITE.url + "/learn/" + a.slug,
      })) },
    }} />
    <Link href="/learn#topics" prefetch={false}>← All topics</Link>
    <h1 className="sos-h1">{t.title}</h1>
    <h2>{t.question}</h2>
    <p>{t.intro}</p>
    <aside className="topic-prep">
      <h2>{heading}</h2>
      <p>{detail}</p>
      <Link prefetch={false} href={path}>{label} →</Link>
    </aside>
    <h2 className="sos-kicker">Reading list</h2>
    <ol>{reading.map(a => <li key={a.slug}>
      <Link prefetch={false} href={"/learn/"+a.slug}>
        <EvidenceBadge grade={a.grade} />
        <h3>{a.title} →</h3>
        <p>{a.deck}</p>
      </Link>
    </li>)}</ol>
    <h2>Questions for your visit</h2>
    <ul>{t.prompts.map(q => <li key={q}>{q}</li>)}</ul>
    <div className="topic-actions">
      {t.href !== "/tools/appointment-sheet" && (
        <Link className="sos-btn sos-btn--primary" prefetch={false} href={t.href}>{t.action} →</Link>
      )}
      <a href={"/tools/appointment-sheet#questions-" + t.slug}
        className={t.href === "/tools/appointment-sheet" ? "sos-btn sos-btn--primary" : undefined}>
        Choose these questions on the appointment sheet →
      </a>
      <Link prefetch={false} href={t.more}>{t.extra} →</Link>
    </div>
  </article>;
}
