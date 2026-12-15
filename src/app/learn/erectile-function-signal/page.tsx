import type { Metadata } from "next";
import { MorseSOS } from "@/components/MorseSOS";
import { MaterialSection } from "@/components/graphics/MaterialSection";
import Link from "next/link";
import { ArticleMeta } from "@/components/ArticleMeta";
import { withReview } from "@/lib/jsonld";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { RelatedArticles } from "@/components/RelatedArticles";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { Figure } from "@/components/Figure";
import { VesselCaliber } from "@/components/figures/VesselCaliber";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Erectile function is a signal",
  description:
    "Erectile dysfunction is often the earliest visible sign of cardiovascular or metabolic disease, years before a heart attack or diabetes diagnosis. Why the body flags it here first, and why it's a reason to get a workup.",
  alternates: { canonical: "/learn/erectile-function-signal" },
  openGraph: {
    title: "Erectile function is a signal",
    description:
      "Erectile dysfunction is often the earliest visible sign of cardiovascular or metabolic disease, years before a heart attack or diabetes diagnosis. Why the body flags it here first, and why it's a reason to get a workup.",
    url: `${SITE.url}/learn/erectile-function-signal`,
    siteName: SITE.name,
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "Erectile function is a signal",
    description:
      "Erectile dysfunction is often the earliest visible sign of cardiovascular or metabolic disease, years before a heart attack or diabetes diagnosis. Why the body flags it here first, and why it's a reason to get a workup.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  name: "Erectile function is a signal",
  url: `${SITE.url}/learn/erectile-function-signal`,
  description:
    "Erectile dysfunction as an early marker of cardiovascular and metabolic disease, and why it warrants a medical workup.",
  about: { "@type": "MedicalCondition", name: "Erectile dysfunction" },
  audience: { "@type": "Patient" },
};

export default function SignalPage() {
  return (
    <article className="sos-container signal-article">
      <JsonLd data={withReview(jsonLd, "erectile-function-signal")} />
      <header className="signal-opening">
        <div className="signal-opening__title">
          <Breadcrumbs slug="erectile-function-signal" />
          <p className="sos-kicker"><b>Why it matters</b></p>
          <h1 className="sos-h1">Erectile function <br />is a <em>signal</em></h1>
        </div>
        <MaterialSection />
        <ArticleMeta slug="erectile-function-signal" />
        <MorseSOS />
      </header>

      <p className="sos-prose" style={{ marginBottom: "40px" }}>
        An erection is a vascular event. It depends on healthy blood vessels and
        the nitric-oxide signaling that opens them. So when it starts to fail,
        the body is often reporting a problem that reaches far beyond the bedroom.
        For a lot of men, erectile dysfunction is the{" "}
        <strong>first visible sign</strong>{" "}of a vascular or metabolic disease
        that hasn&apos;t announced itself anywhere else yet. That&apos;s why we
        treat it as a signal, one worth answering. If you&apos;re not sure how
        loud the signal is, you can{" "}
        <Link href="/tools/erectile-function-score">score it in two minutes</Link>.
      </p>

      <Section title="Why the signal shows up here first">
        <p className="sos-prose" style={{ marginBottom: "12px" }}>
          The same lining that runs through your heart&apos;s arteries (the
          endothelium) runs through the arteries of the penis. When that lining
          starts to stiffen or fur with plaque, blood flow suffers everywhere.
          But the penile arteries are <strong>smaller</strong>, so they choke
          first. The result can precede chest symptoms by years.
        </p>
        <p className="sos-prose">
          In other words, ED and cardiovascular disease are often two faces of{" "}
          <em>the same underlying disorder</em> (systemic endothelial
          dysfunction) showing up in the most sensitive place first.
        </p>
        <Figure
          num={1}
          caption={
            <>
              The artery size hypothesis, to scale. The same thickness of
              plaque laid into a penile artery (1 to 2 mm), a coronary artery
              (3 to 4 mm), and an internal carotid (5 to 7 mm). The small
              vessel is nearly shut while the large one barely notices, which
              is why the plaque burden that impairs an erection may only
              narrow a coronary by 30 to 40 percent, and why erectile symptoms
              typically run two to three years ahead of chest symptoms.
              Plaque thickness illustrative; calibers as published.
            </>
          }
        >
          <VesselCaliber />
        </Figure>
      </Section>

      <Section title="What it can be warning about">
        <div className="journal-claims">
          <div className="journal-claim">
            <h3>
              Cardiovascular disease
            </h3>
            <p className="sos-prose">
              Research consistently finds ED often precedes cardiovascular
              disease by roughly <strong>2–5 years</strong>, a window in which
              risk can actually be measured and lowered. Guidelines increasingly
              treat new ED as a prompt to screen for cardiovascular risk factors,
              especially in a younger or otherwise healthy man.
            </p>
          </div>
          <div className="journal-claim">
            <h3>
              Metabolic disease: insulin resistance &amp; diabetes
            </h3>
            <p className="sos-prose">
              Insulin resistance impairs the same nitric-oxide signaling, and it
              tracks with low testosterone and low SHBG, a relationship that runs
              both directions. ED can be the first clinical sign of insulin
              resistance and metabolic syndrome, sometimes well before a diabetes
              diagnosis.
            </p>
          </div>
        </div>
      </Section>

      <Section title="This is the smart-move part">
        <p className="sos-prose">
          The point isn&apos;t alarm. It&apos;s leverage. A symptom that shows up
          early is a <strong>gift of time</strong>{" "}if you act on it. Treating the
          erection in isolation with a pill, a peptide, or an injection, without asking
          what it&apos;s signaling, is treating the smoke and ignoring the fire.
          The strong move is to bring it to a clinician and get screened. No
          shame in it; it&apos;s exactly the conversation your urologist
          doesn&apos;t always have time for.
        </p>
      </Section>

      <Section title="What a workup usually looks at">
        <ul className="sos-prose" style={list}>
          <li>
            <strong>Androgen panel:</strong>{" "}total and free testosterone, SHBG.
          </li>
          <li>
            <strong>Metabolic / insulin markers:</strong>{" "}fasting glucose,
            fasting insulin, HbA1c, a lipid panel, and sometimes hs-CRP.
          </li>
          <li>
            <strong>The basics that get skipped:</strong>{" "}blood pressure, weight,
            and a real conversation about the whole picture.
          </li>
          <li>
            Curious what that costs and how to get value?{" "}
            <Link href="/learn/what-it-costs">What it costs</Link>{" "}walks the
            price of the workup and the rest of the stack.
          </li>
        </ul>
      </Section>

      <Section title="The bottom line">
        <p className="sos-prose">
          Erectile function is one of the most honest readouts of vascular and
          metabolic health a man gets, and it often speaks first. Answer the
          signal: get the workup, treat the cause, and let the symptom improve
          because the system underneath it did.
        </p>
      </Section>

      <div className="sos-card sos-card--deep journal-sources">
        <p className="sos-kicker" style={{ marginBottom: "10px" }}>
          Sources &amp; important note
        </p>
        <div className="journal-references">
          <p>Drawn from:</p>
          <ul>
            <li><a href="https://www.mayoclinic.org/diseases-conditions/erectile-dysfunction/in-depth/erectile-dysfunction/art-20045141" target="_blank" rel="noopener noreferrer">Mayo Clinic (ED: a sign of heart disease?)</a>;</li>
            <li><a href="https://pubmed.ncbi.nlm.nih.gov/24011423/" target="_blank" rel="noopener noreferrer">systematic review of ED &amp; cardiovascular disease</a>;</li>
            <li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC9405076/" target="_blank" rel="noopener noreferrer">review of endothelial dysfunction, ED &amp; CVD</a>;</li>
            <li><a href="https://pubmed.ncbi.nlm.nih.gov/16387561/" target="_blank" rel="noopener noreferrer">Montorsi et al., the artery size hypothesis (Am J Cardiol 2005)</a>{" "}with the calibers as summarized in{" "}<a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4442980/" target="_blank" rel="noopener noreferrer">ED and cardiovascular disease (PMC)</a>{" "}and{" "}<a href="https://cuaj.ca/index.php/journal/article/view/2311" target="_blank" rel="noopener noreferrer">Brock, CUAJ 2014</a>; and</li>
            <li><a href="https://diabetesjournals.org/care/article/34/7/1669/38648/Low-Testosterone-Associated-With-Obesity-and-the" target="_blank" rel="noopener noreferrer">Diabetes Care (low testosterone, metabolic syndrome &amp; T2D)</a>.</li>
          </ul>
        </div>
        <p className="sos-note">
          This is general education, not medical advice, and not a substitute for
          evaluation by a licensed clinician. If you have new or worsening
          erectile difficulty, see a clinician. It&apos;s worth a real workup.
        </p>
      </div>
      <Faq slug="erectile-function-signal" />
      <RelatedArticles slug="erectile-function-signal" />
    </article>
  );
}

const list: React.CSSProperties = {
  listStyle: "none",
  display: "flex",
  flexDirection: "column",
  gap: "12px",
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginTop: "44px" }}>
      <h2 className="sos-h2" style={{ marginBottom: "16px" }}>{title}</h2>
      {children}
    </section>
  );
}
