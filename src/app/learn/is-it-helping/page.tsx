import Link from "next/link";
import { ArticleMeta } from "@/components/ArticleMeta";
import { ArticleShell } from "@/components/ArticleShell";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { RelatedArticles } from "@/components/RelatedArticles";
import { JsonLd } from "@/components/JsonLd";
import { withReview } from "@/lib/jsonld";
import { articles } from "@/lib/articles";
import { SOURCES } from "@/lib/sources";
import { SITE } from "@/lib/site";

const slug = "is-it-helping";
const article = articles.find(item => item.slug === slug)!;
const canonical = "/learn/" + slug;
export const metadata = {
  title: article.title,
  description: article.summary,
  alternates: { canonical },
  openGraph: {
    title: article.title,
    description: article.summary,
    url: `${SITE.url}${canonical}`,
    siteName: SITE.name,
    type: "article" as const,
  },
  twitter: {
    card: "summary_large_image" as const,
    title: article.title,
    description: article.summary,
  },
};
const toc = [
  { id: "variation", label: "The first week" },
  { id: "compare", label: "What to compare" },
  { id: "visit", label: "At follow-up" },
];

export default function IsItHelping() {
  return (
    <ArticleShell toc={toc}>
      <JsonLd data={withReview({
        "@context": "https://schema.org", "@type": "MedicalWebPage",
        name: article.title, description: article.summary, url: SITE.url + canonical,
      }, slug)} />
      <Breadcrumbs slug={slug} />
      <p className="sos-kicker">The workup</p>
      <h1 className="sos-h1">{article.title}</h1>
      <ArticleMeta slug={slug} gradeNote="The grade covers measurement principles. An individual timeline cannot establish treatment efficacy." />
      <section>
        <h2 id="variation">What was happening the week you started?</h2>
        <p className="sos-prose">Say you started tracking after an unusually difficult week. The next week, erections came more easily. You also slept better, a deadline passed and you started a prescription. Which change helped?</p>
        <p className="sos-prose">Even if nothing else changed, an unusually low first rating often gives way to a more typical one. Statisticians call this regression to the mean. It works in the other direction too. An exceptional first week can make an ordinary one look like a setback.</p>
        <p className="sos-prose">When several things change together, the dates alone can’t separate their effects. Keep the ordinary weeks in the record too. A missing week means you have no observation for that week.</p>
      </section>
      <section>
        <h2 id="compare">Use the same question each time</h2>
        <p className="sos-prose">Pick a change you would notice in daily life. Maybe it’s maintaining an erection long enough for sex, or feeling less worried beforehand. Those can move in different directions.</p>
        <p className="sos-prose">In <Link href="/log">the Log</Link>, compare weekly firmness with earlier firmness and confidence with earlier confidence. Each uses a five-point scale. The <Link href="/tools/erectile-function-score">SHIM self-check</Link> combines five answers into a score out of 25. Adding weekly ratings together won’t reproduce it. Follow the questionnaire’s recall period each time and ask when repeating it would be useful.</p>
        <p className="sos-prose">For labs, bring the original reports with collection dates, units and reference intervals. The date you saved a result may be weeks after the draw.</p>
      </section>
      <section>
        <h2 id="visit">Give the benefit and the downside equal space</h2>
        <div className="sos-card">
          <EvidenceBadge grade="anecdote" />
          <p className="sos-note">Illustrative example</p>
          <p className="sos-prose">“I felt more confident in three of the last four weeks. Firmness varied. I also had headaches twice. What would help us judge whether the benefit is worth it?”</p>
        </div>
        <p className="sos-prose">Bring the dates, what else changed and any side effects to the visit. Use the <Link href="/prep-packet">Prep Packet</Link> to choose your questions. Discuss medication changes with your prescriber. If a symptom worries you, contact your clinician promptly, even if your record is incomplete.</p>
      </section>
      <div className="sos-card sos-card--deep journal-sources">
        <p className="sos-kicker">Sources</p>
        <p className="sos-note">{SOURCES[slug].map(({ title, url }) => (
          <span key={url}><a href={url}>{title}</a><br /></span>
        ))}</p>
        <p className="sos-note">General education. A clinician can interpret your record in the context of your health history.</p>
      </div>
      <RelatedArticles slug={slug} />
    </ArticleShell>
  );
}
