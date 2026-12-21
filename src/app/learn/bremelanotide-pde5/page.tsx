import { ArticleShell } from "@/components/ArticleShell";
import { articleSummary } from "@/lib/articles";
import type { Metadata } from "next";
import { MorseSOS } from "@/components/MorseSOS";
import Link from "next/link";
import { ArticleMeta } from "@/components/ArticleMeta";
import { withReview } from "@/lib/jsonld";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SourcesCard } from "@/components/SourcesCard";
import { RelatedArticles } from "@/components/RelatedArticles";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { SITE } from "@/lib/site";
import { Prose } from "@/components/Prose";

const articleDescription = articleSummary("bremelanotide-pde5");

export const metadata: Metadata = {
  title: "Bremelanotide + PDE5: two different levers",
  description: articleDescription,
  alternates: { canonical: "/learn/bremelanotide-pde5" },
  openGraph: {
    title: "Bremelanotide + PDE5: two different levers",
    description: articleDescription,
    url: `${SITE.url}/learn/bremelanotide-pde5`,
    siteName: SITE.name,
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bremelanotide + PDE5: two different levers",
    description: articleDescription,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  name: "Bremelanotide + PDE5: two different levers",
  url: `${SITE.url}/learn/bremelanotide-pde5`,
  description: articleDescription,
  about: { "@type": "MedicalTherapy", name: "Bremelanotide" },
  audience: { "@type": "Patient" },
};

export default function BremelanotidePde5Page() {
  return (
    <ArticleShell slug="bremelanotide-pde5" className="sos-container">
      <JsonLd data={withReview(jsonLd, "bremelanotide-pde5")} />
      <Breadcrumbs slug="bremelanotide-pde5" />
      <p className="sos-kicker" style={{ marginBottom: "14px" }}>
        <b>Treatment &amp; pharmacology</b>
      </p>
      <h1 className="sos-h1" style={{ marginBottom: "18px" }}>
        Bremelanotide + PDE5: two different levers
      </h1>
      <ArticleMeta slug="bremelanotide-pde5" gradeNote="The combination in men is early-stage and off-label. Bremelanotide's blood-pressure effect and cardiovascular contraindications are Established from its FDA label." />

      <MorseSOS style={{ margin: "34px 0" }} />

      {/* Safety callout: read first */}
      <aside
        role="note"
        className="sos-card"
        style={{
          border: "1.5px solid var(--sos-emergency)",
          background: "var(--sos-emergency-glow)",
          marginBottom: "40px",
        }}
      >
        <p className="sos-kicker" style={{ color: "var(--sos-emergency)", marginBottom: "8px" }}>
          Read this first
        </p>
        <Prose size="base">
          Bremelanotide <strong>raises blood pressure</strong>{" "}and is
          contraindicated in uncontrolled hypertension or known cardiovascular
          disease. In men it is <strong>off-label</strong>, and combining it with
          a PDE5 inhibitor is not an approved regimen. This is a decision for a
          clinician who has screened your cardiovascular status. Not a stack to
          assemble yourself.
        </Prose>
      </aside>

      <Prose style={{ marginBottom: "40px" }}>
        The reason combining these two is even interesting is that they don&apos;t
        do the same job. A PDE5 inhibitor is <strong>peripheral hydraulics</strong>:{" "}
        it helps the blood vessels of the penis open once arousal is already
        happening. Bremelanotide works <strong>upstream, in the brain</strong>, on
        desire and arousal itself. Two different levers on two different parts of
        the problem.
      </Prose>

      <Section title="Two mechanisms, not one bigger one">
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div className="sos-card" style={{ borderLeft: "3px solid var(--sos-copper)" }}>
            <h3 className="sos-h2" style={{ fontSize: "13px", marginBottom: "8px" }}>
              PDE5 inhibitors: peripheral
            </h3>
            <Prose size="base">
              Work through the nitric-oxide / cGMP pathway to relax and open
              penile blood vessels. They enable an erection when arousal is
              present, but they don&apos;t create desire. (More in{" "}
              <Link href="/learn/pde5-long-term">PDE5 inhibitors, long term</Link>.)
            </Prose>
          </div>
          <div className="sos-card" style={{ borderLeft: "3px solid var(--sos-copper)" }}>
            <h3 className="sos-h2" style={{ fontSize: "13px", marginBottom: "8px" }}>
              Bremelanotide (PT-141): central
            </h3>
            <Prose size="base">
              A melanocortin-receptor agonist that acts in the central nervous
              system on the pathways of sexual desire and arousal, upstream of
              the erection itself. That&apos;s a fundamentally different target
              from a PDE5 inhibitor, which is exactly why the two could address
              different failure points. [3]
            </Prose>
          </div>
        </div>
      </Section>

      <Section title="What the evidence actually shows">
        <Prose size="base" style={{ marginBottom: "12px" }}>
          Early-phase trials found that co-administering PT-141 with sildenafil
          produced a <strong>significantly greater erectile response</strong>{" "}than
          sildenafil alone. [1] In men who didn&apos;t respond adequately to sildenafil,
          PT-141 outperformed placebo (roughly <strong>34% vs 9%</strong>{" "}reporting
          meaningful improvement), pointing to a real add-on role for PDE5
          non-responders. [2]
        </Prose>
        <p className="sos-note">
          Read that with care. These were <strong style={{ color: "var(--sos-text-hi)" }}>small, early-stage</strong>{" "}
          studies, largely of an intranasal formulation that was later
          discontinued. The only approved bremelanotide product (Vyleesi, a
          subcutaneous injection) is approved <strong style={{ color: "var(--sos-text-hi)" }}>for women</strong>{" "}with
          low sexual desire. Use in men, and the combination with a PDE5
          inhibitor, is off-label and not established. Promising ≠ proven.
        </p>
      </Section>

      <Section title="The catch that changes the calculus: it raises blood pressure">
        <Prose size="base" style={{ marginBottom: "12px" }}>
          This is the part that makes &quot;just add it for more effect&quot;
          wrong. Bremelanotide <strong>transiently raises blood pressure</strong>, about 6 mmHg
          systolic, peaking a few hours after a dose, and lowers
          heart rate, returning to baseline within about half a day. Its label
          <strong> contraindicates</strong>{" "}it in uncontrolled hypertension or
          known cardiovascular disease, does not recommend it in people at high
          cardiovascular risk, and caps use at no more than a few doses a month. [4]
        </Prose>
        <Prose size="base">
          So it isn&apos;t &quot;extra vasodilation&quot; layered on a PDE5
          inhibitor. It&apos;s a drug pushing blood pressure the{" "}
          <em>opposite</em>{" "}direction, with its own cardiac profile. That&apos;s
          precisely why the combination belongs with a prescriber who has checked
          your heart and blood pressure first, and why the{" "}
          <Link href="/learn/erectile-function-signal">cardiovascular workup</Link>{" "}
          matters here more than ever.
        </Prose>
      </Section>

      <Section title="And most 'PT-141' isn't the approved drug">
        <Prose>
          Because it&apos;s off-label in men, much of what&apos;s sold as
          &quot;PT-141&quot; is gray-market research product: the unverified
          identity, purity, and dose problem covered in{" "}
          <Link href="/learn/product-forms">what you&apos;re actually buying</Link>.
          Stacking an unverified pressor with a vasodilator, off a baggie, with no
          clinician watching your blood pressure, is where the real danger lives.
          The legitimate path is a licensed prescriber.
        </Prose>
      </Section>

      <Section title="The bottom line">
        <Prose>
          The two-lever idea is genuine pharmacology, and there&apos;s early
          evidence it can help men who don&apos;t respond to a PDE5 inhibitor
          alone. But in men it&apos;s off-label, the combination evidence is
          early, and bremelanotide&apos;s blood-pressure and cardiac effects make
          self-combining genuinely risky. The alpha, if there is one, is only
          real inside a supervised, cardiovascularly-screened plan. Never out of
          a baggie.
        </Prose>
      </Section>

      <SourcesCard slug="bremelanotide-pde5" />
      <Faq slug="bremelanotide-pde5" />
      <RelatedArticles slug="bremelanotide-pde5" />
    </ArticleShell>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginTop: "44px" }}>
      <h2 className="sos-h2" style={{ marginBottom: "16px" }}>{title}</h2>
      {children}
    </section>
  );
}
