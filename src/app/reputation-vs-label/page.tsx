import Link from "next/link";
import { articles } from "@/lib/articles";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { Prose } from "@/components/Prose";
import type { Metadata } from "next";
import { StepHeader } from "@/components/StepHeader";
import { categories, published } from "@/lib/reputation-vs-label/registry";
import { SeriesBrowser } from "./SeriesBrowser";

export const metadata: Metadata = {
  title: "Reputation vs. Label",
  description: "Compare what prescription drugs are famous for with their FDA-approved uses, warnings and access requirements.",
  alternates: { canonical: "/reputation-vs-label" },
};

export default function Series() {
  const essays = articles.filter(article => article.afterHours);
  const feature = published.find(entry => entry.slug === "xyrem");
  return (
    <div className="sos-container journal-index">
      <StepHeader as="h1" step="understand" title={<>Reputation <em>vs.</em> Label</>} className="sos-page-head"
        more={{ href: "/methodology", label: "How we grade →" }}>
        What’s the drug famous for? What did the FDA approve? Read the two side by side.
        Each grade covers the approved use. The reputation is a claim we’re checking.
      </StepHeader>
      <aside aria-labelledby="sin-dept" className="sos-card grid gap-3 mb-8">
        <h2 id="sin-dept" className="sos-kicker">Sin Dept. · Miami &amp; Las Vegas</h2>
        <Prose>
          Before GHB had a reputation on the dance floor, it had a sales pitch in the
          weight room. <Link href="/learn/ghb-supplement-years">Start with the supplement years →</Link>
        </Prose>
        <Prose size="base">
          <Link href="/learn/miami-vegas-after-dark">A lifter’s guide to Miami and Vegas after dark →</Link>
        </Prose>
        {feature && (
          <Prose size="base">
            <Link href={`/reputation-vs-label/${feature.slug}`}>What the Xyrem label says today →</Link>
          </Prose>
        )}
        <nav className="sos-lib__chips" aria-label="Browse Sin Dept.">
          <a className="sos-chip" href="#spotlights">Drug spotlights <b>{published.length}</b></a>
          <a className="sos-chip" href="#miami-after-hours">Miami After Hours <b>{essays.length}</b></a>
        </nav>
      </aside>
      <p className="sos-note mb-8">
        <strong>Suspected overdose? Call <a href="tel:911">911</a> now in the US.</strong>{" "}
        <Link href="/learn/overdose-on-a-night-out">When your friend won’t wake up →</Link>
      </p>
      <h2 className="sos-h2" id="spotlights">Drug spotlights</h2>
      <SeriesBrowser entries={published} sections={categories} />
      <section className="mt-12" aria-labelledby="miami-after-hours">
        <h2 className="sos-h2 mb-3" id="miami-after-hours">Miami After Hours</h2>
        <Prose>
          For the nights you want to remember and the mornings you’d like to keep.
        </Prose>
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
    </div>
  );
}
