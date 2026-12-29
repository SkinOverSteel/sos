import type { Metadata } from "next";
import { Scene } from "@/components/Scene";
import { MomentRow, monthYear } from "@/components/MomentRow";
import { EvidenceBadge } from "@/components/EvidenceBadge";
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
          <p><EvidenceBadge grade="established" /> means strong support, <EvidenceBadge grade="emerging" /> marks early or mixed research,
            {" "}<EvidenceBadge grade="anecdote" /> identifies a personal account and <EvidenceBadge grade="high-risk" /> flags a risk of injury.
            {" "}<a href="/methodology">How we grade evidence →</a></p>
        </section>
        <section className="night-strip">
          <h2><a href="/after-hours">After Hours →</a></h2>
          {["sober-at-space", "south-beach-at-35", "high-testosterone-low-desire"].map(slug =>
            <a key={slug} href={`/learn/${slug}`}>{moments[slug].title}</a>)}
        </section>
        <section className="night-strip instruments">
          <h2><a href="/tools">Tools →</a></h2>
          <a href="/tools/shim">SHIM score (IIEF-5)</a>
          <a href="/tools/free-testosterone">Free testosterone calculator</a>
          <a href="/tools/treatment-cost">Treatment cost estimator</a>
        </section>
      </div>
    </div>
  );
}
