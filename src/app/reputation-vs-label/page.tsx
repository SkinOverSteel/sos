import { SITE_CARD } from "@/lib/page-metadata";
import { InteractionGrid } from "./InteractionGrid";
import Link from "next/link";
import { seriesIds, seriesLabels, type AfterHoursSeries } from "@/lib/after-hours";
import { articles } from "@/lib/articles";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { Prose } from "@/components/Prose";
import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { SITE } from "@/lib/site";
import { StepHeader } from "@/components/StepHeader";
import { categories, published } from "@/lib/reputation-vs-label/registry";
import { SeriesBrowser } from "./SeriesBrowser";

export const metadata: Metadata = {
  title: "Reputation vs. Label",
  description: "Compare what prescription drugs are famous for with their FDA-approved uses, warnings and access requirements.",
  alternates: { canonical: "/reputation-vs-label" },
  openGraph: {
    title: "Reputation vs. Label",
    description: "Compare what prescription drugs are famous for with their FDA-approved uses, warnings and access requirements.",
    url: "https://skinoversteel.com/reputation-vs-label",
    siteName: "Skin Over Steel",
    images: [SITE_CARD],
    type: "website",
  },
};

const intros: Record<AfterHoursSeries, string> = {
  "miami-after-hours": "For the nights you want to remember and the mornings you’d like to keep.",
  chemsex: "What to ask before meeting, when to seek care and how to talk about sex and drugs at a visit.",
};

export default function Series() {
  const collections = seriesIds.map(id => ({
    id,
    essays: articles.filter(article => article.afterHoursSeries === id),
  })).filter(({ essays }) => essays.length > 0);
  const feature = published.find(entry => entry.slug === "xyrem");
  return (
    <div className="sos-container journal-index">
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "CollectionPage",
        name: "Reputation vs. Label", url: SITE.url + "/reputation-vs-label", description: metadata.description,
        isPartOf: { "@id": SITE.url + "/#website" }, publisher: { "@id": SITE.url + "/#org" },
        mainEntity: { "@type": "ItemList", numberOfItems: published.length, itemListElement: published.map((entry, i) => ({
          "@type": "ListItem", position: i + 1, name: entry.brand, url: `${SITE.url}/reputation-vs-label/${entry.slug}`,
        })) },
      }} />
      <StepHeader as="h1" step="understand" title={<>Reputation <em>vs.</em> Label</>} className="sos-page-head"
        more={{ href: "/methodology", label: "How we grade →" }}>
        What’s the drug famous for? What did the FDA approve? Read the two side by side.
        Each grade covers the approved use. The reputation is a claim we’re checking.
      </StepHeader>
      <aside aria-labelledby="sin-dept" className="sos-card grid gap-3 mb-8">
        <h2 id="sin-dept" className="sos-kicker">Sin Dept. · Miami &amp; Las Vegas</h2>
        <Prose>
          Before GHB had a reputation on the dance floor, it had a sales pitch in the
          weight room. <Link prefetch={false} href="/learn/ghb-supplement-years">Start with the supplement years →</Link>
        </Prose>
        <Prose size="base">
          <Link prefetch={false} href="/learn/miami-vegas-after-dark">A lifter’s guide to Miami and Vegas after dark →</Link>
        </Prose>
        {feature && (
          <Prose size="base">
            <Link prefetch={false} href={`/reputation-vs-label/${feature.slug}`}>What the Xyrem label says today →</Link>
          </Prose>
        )}
        <nav className="sos-lib__chips" aria-label="Browse Sin Dept.">
          <a className="sos-chip" href="#interactions">Interaction grid</a>
          <a className="sos-chip" href="#spotlights">Drug spotlights <b>{published.length}</b></a>
          {collections.map(({ id, essays }) => (
            <a key={id} className="sos-chip" href={`#${id}`}>{seriesLabels[id]} <b>{essays.length}</b></a>
          ))}
        </nav>
      </aside>
      <p className="sos-note mb-8">
        <strong>Suspected overdose? Call <a href="tel:911">911</a> now in the US.</strong>{" "}
        <Link prefetch={false} href="/learn/overdose-on-a-night-out">When your friend won’t wake up →</Link>
      </p>
      <h2 className="sos-h2" id="spotlights">Drug spotlights</h2>
      <SeriesBrowser entries={published} sections={categories} />
      <InteractionGrid />
      {collections.map(({ id, essays }) => (
        <section key={id} className="mt-12" aria-labelledby={id}>
          <h2 className="sos-h2 mb-3" id={id}>{seriesLabels[id]}</h2>
          {intros[id] && <Prose>{intros[id]}</Prose>}
          <ul className="sos-lib__list mt-6">
            {essays.map(article => (
              <li key={article.slug}>
                <Link href={`/learn/${article.slug}`} className="block py-5" prefetch={false}>
                  <EvidenceBadge grade={article.grade} />
                  <span className="sos-lib__title mt-2">{article.title}</span>
                  <span className="sos-lib__deck">{article.deck}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
