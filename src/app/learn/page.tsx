import { pageMetadata } from "@/lib/page-metadata";
import { topics, topicPath } from "@/lib/topics";
import { GRADES } from "@/lib/grade-definitions";
import { EditorialFrame } from "@/components/EditorialFrame";
import { SituationMark } from "@/components/graphics/Signals";
import type { Metadata } from "next";
import { StepHeader } from "@/components/StepHeader";
import Link from "next/link";
import { articleCount, articles } from "@/lib/articles";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { JsonLd } from "@/components/JsonLd";
import { learnHubJsonLd } from "@/lib/jsonld";
import { LibraryBrowser } from "@/components/LibraryBrowser";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = pageMetadata({
  title: "Learn",
  description: "Plain-language men’s sexual-health education on erectile function, testosterone, and treatment. Articles carry evidence grades and cite named sources.",
  path: "/learn",
});

export default function LearnHub() {
  const count = (grade: string) => articles.filter(a => a.grade === grade).length;
  const short = (grade: string) => GRADES.find(g => g.grade === grade)?.short;
  return (
    <div className="sos-container journal-index">
      <JsonLd data={learnHubJsonLd()} />
      <StepHeader as="h1" step="understand" title={<>The library, <em>graded</em></>} className="sos-page-head"
        more={{ href: "/reputation-vs-label", label: "Reputation vs. Label →" }}>
        Erectile function, testosterone, treatment and some everyday men’s
        health, in plain language. Each
        article carries an evidence grade for its main takeaway and helps you
        prepare for a conversation with a clinician.
      </StepHeader>
      <EditorialFrame frame="profile" />

      <dl className="sos-lib__legend" aria-label="How the library is graded">
        <div>
          <dt>
            <EvidenceBadge grade="established" />
          </dt>
          <dd>{short("established")} {count("established")} of {articleCount} articles.</dd>
        </div>
        <div>
          <dt>
            <EvidenceBadge grade="emerging" />
          </dt>
          <dd>{short("emerging")} {count("emerging")} of {articleCount} articles.</dd>
        </div>
        <div>
          <dt>
            <EvidenceBadge grade="anecdote" />
          </dt>
          <dd>{short("anecdote")} {count("anecdote")} of {articleCount} articles.</dd>
        </div>
        <div>
          <dt><EvidenceBadge grade="high-risk" /></dt>
          <dd>{short("high-risk")} {count("high-risk")} of {articleCount} articles.</dd>
        </div>
        <div className="sos-lib__legend-link">
          <dd>
            <Link prefetch={false} href="/methodology">How we grade →</Link>
          </dd>
        </div>
      </dl>

      <section aria-labelledby="start-here">
        <div className="sos-lib__head">
          <h2 id="start-here" className="sos-h2">
            Start where you are
          </h2>
          <a href="#library" className="sos-note sos-lib__skip">
            Skip to the full library ↓
          </a>
        </div>
        <div className="sos-routes">
          {ROUTES.map((r) => (
            <Link
              prefetch={false}
              key={r.title}
              href={r.href}
              className={`sos-card sos-route${r.href === "/support" ? " sos-route--urgent" : ""}`}
            >
              <SituationMark kind={r.mark} />
              <h3 className="sos-route__title">{r.title}</h3>
              <p className="sos-route__text">
                <strong>Best for.</strong> {r.bestFor}
              </p>
              <p className="sos-route__text">
                <strong>You leave with.</strong> {r.leavesWith}
              </p>
              <span className="sos-route__cta">Start: {r.startWith} →</span>
            </Link>
          ))}
        </div>
      </section>

      <nav id="topics" aria-label="Topic guides" className="mt-10 grid gap-3">
        <h2 className="sos-h2">Explore by topic</h2>
        {topics.map(t => <Link key={t.slug} className="border-t py-3" prefetch={false} href={topicPath(t)}>{t.title} →</Link>)}
      </nav>

      <section id="library" aria-labelledby="library-heading" style={{ marginTop: "56px" }}>
        <h2 id="library-heading" className="sos-h2" style={{ marginBottom: "6px" }}>
          Everything in the library
        </h2>
        <p className="sos-note" style={{ marginBottom: "20px" }}>
          Grouped in reading order. Narrow by section, series, grade, or a word
          in the title.
        </p>
        <LibraryBrowser articles={articles} />
      </section>
    </div>
  );
}
