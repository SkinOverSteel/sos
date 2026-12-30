import type { Metadata } from "next";
import { Scene } from "@/components/Scene";
import { MomentRow, monthYear } from "@/components/MomentRow";
import { GRADES } from "@/lib/grade-definitions";
import { EvidenceBadge, type Grade } from "@/components/EvidenceBadge";
import { articles } from "@/lib/articles";
import { LIBRARY_CHANGED } from "@/lib/last-modified";
import { SITE } from "@/lib/site";
import { SITE_CARD } from "@/lib/page-metadata";
import { SOURCES } from "@/lib/sources";
import { moments, tonight } from "@/lib/moments";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: SITE.name, images: [SITE_CARD] },
};

const gradePhrases = {
  established: "Strong evidence",
  emerging: "Early or mixed data",
  anecdote: "Individual reports",
  "high-risk": "Evidence of injury",
} satisfies Record<Grade, string>;

const sourceCount = new Set(articles.flatMap(({ slug }) =>
  SOURCES[slug].map(({ url }) => url.replace(/#.*$/, "").replace(/\/$/, ""))
)).size;

export default function Home() {
  return (
    <div className="night-home">
      <Scene>
        <h1>{SITE.tagline}</h1>
        <p className="night-credit">Editorially reviewed · Updated {monthYear(LIBRARY_CHANGED)} · {sourceCount} cited sources</p>
      </Scene>
      <div className="night-width">
        <div className="way-in">
          <p>You’re home, the lights are off and you’ve still got the question you left out of the visit.</p>
          <a href="/learn">Open the library →</a>
        </div>
        <section aria-labelledby="tonight">
          <h2 id="tonight">Tonight’s list</h2>
          {tonight.map((slug, index) =>
            <MomentRow key={slug} index={index} article={articles.find(a => a.slug === slug)!} />)}
        </section>
        <section className="night-key">
          <h2>The grade</h2>
          <div>
            <dl>
              {GRADES.map(({grade}) => (
                <div key={grade}>
                  <dt><EvidenceBadge grade={grade} /></dt>
                  <dd>{gradePhrases[grade]}</dd>
                </div>
              ))}
            </dl>
            <a href="/methodology">How we grade evidence →</a>
          </div>
        </section>
        <section className="night-strip">
          <h2><a href="/after-hours">After Hours →</a></h2>
          {["sober-at-space", "south-beach-at-35", "high-testosterone-low-desire"].map(slug =>
            <a key={slug} href={`/learn/${slug}`}>{moments[slug].title}</a>)}
        </section>
        <section className="night-strip instruments">
          <h2><a href="/tools">Tools →</a></h2>
          <a href="/tools/shim">SHIM score (IIEF-5)<small>Answer five questions about erectile function and see your score.</small></a>
          <a href="/tools/free-testosterone">Free testosterone calculator<small>Estimate free testosterone from total testosterone, SHBG and albumin.</small></a>
          <a href="/tools/treatment-cost">Treatment cost estimator<small>Compare medication, visit and lab costs across providers.</small></a>
        </section>
        <p className="care-exits"><a href="/directory">Compare providers</a> or <a href="/near-me">find care near you</a>.</p>
      </div>
    </div>
  );
}
