import type { Metadata } from "next";
import { MorseSOS } from "@/components/MorseSOS";
import Link from "next/link";
import { ArticleMeta } from "@/components/ArticleMeta";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { RelatedArticles } from "@/components/RelatedArticles";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { withReview } from "@/lib/jsonld";
import { SITE } from "@/lib/site";
import { Prose } from "@/components/Prose";

export const metadata: Metadata = {
  title: "Erections are trainable",
  description:
    "Aerobic exercise can improve erectile function. Researchers are still studying which intensity helps most. Learn when to discuss heart safety before training.",
  alternates: { canonical: "/learn/training-for-erections" },
  openGraph: {
    title: "Erections are trainable",
    description:
    "Aerobic exercise can improve erectile function. Researchers are still studying which intensity helps most. Learn when to discuss heart safety before training.",
    url: `${SITE.url}/learn/training-for-erections`,
    siteName: SITE.name,
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "Erections are trainable",
    description:
    "Aerobic exercise can improve erectile function. Researchers are still studying which intensity helps most. Learn when to discuss heart safety before training.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  name: "Erections are trainable",
  url: `${SITE.url}/learn/training-for-erections`,
  description:
    "Aerobic exercise can improve erectile function. Researchers are still studying which intensity helps most. Learn when to discuss heart safety before training.",
  about: { "@type": "MedicalCondition", name: "Erectile dysfunction" },
  audience: { "@type": "Patient" },
};

export default function TrainingForErectionsPage() {
  return (
    <article className="sos-container">
      <JsonLd data={withReview(jsonLd, "training-for-erections")} />
      <Breadcrumbs slug="training-for-erections" />
      <p className="sos-kicker" style={{ marginBottom: "14px" }}>
        <b>Foundations</b>
      </p>
      <h1 className="sos-h1" style={{ marginBottom: "18px" }}>
        Erections are trainable
      </h1>
      <ArticleMeta
        slug="training-for-erections"
        gradeNote="That exercise improves erectile function is well established; the emphasis on higher-intensity and anaerobic training is the emerging, mechanism-driven frontier. The ED-outcome trials are still catching up to the physiology."
      />

      <MorseSOS style={{ margin: "34px 0" }} />

      <Prose style={{ marginBottom: "40px" }}>
        Regular aerobic exercise can help some men with ED. If you’re
        choosing between a brisk walk and harder intervals, the evidence
        gives you more room than you might think. The trials show a benefit
        from aerobic activity, but they haven’t settled the best intensity.
        Ask how exercise fits alongside treatments such as a{" "}
        <Link href="/learn/pde5-lineup">PDE5 inhibitor</Link>.
      </Prose>

      <section>
        <h2 className="sos-h2" style={{ marginBottom: "6px" }}>
          The chain, from effort to erection
        </h2>
        <p className="sos-note" style={{ marginBottom: "22px" }}>
          Why hard training reaches all the way down to blood flow.
        </p>
        <div className="sos-steps">
          <div className="sos-steps__rail" aria-hidden="true" />

          <div className="sos-step">
            <div className="sos-step__num">1</div>
            <div>
              <p className="sos-step__title">You train with intensity</p>
              <Prose size="base">
                Hard aerobic intervals and resistance work send blood surging
                through the arteries, far more than easy, steady movement does.
              </Prose>
            </div>
          </div>

          <div className="sos-step">
            <div className="sos-step__num">2</div>
            <div>
              <p className="sos-step__title">The vessel walls feel the drag</p>
              <Prose size="base">
                That surge pulls on the endothelium: a force called{" "}
                <strong>shear stress</strong>. It&apos;s not damage; it&apos;s the
                signal the whole adaptation runs on.
              </Prose>
            </div>
          </div>

          <div className="sos-step">
            <div className="sos-step__num">3</div>
            <div>
              <p className="sos-step__title">Nitric oxide rises</p>
              <Prose size="base">
                The endothelium responds by making more nitric oxide, and getting
                better at it. That&apos;s the same molecule the whole erection
                mechanism, and every ED pill, depends on.
              </Prose>
            </div>
          </div>

          <div className="sos-step">
            <div className="sos-step__num">4</div>
            <div>
              <p className="sos-step__title">Vessels open faster and wider</p>
              <Prose size="base">
                Better endothelial function means arteries dilate harder and more
                reliably on demand, measurable as improved flow-mediated
                dilation, the lab stand-in for erection-readiness.
              </Prose>
            </div>
          </div>

          <div className="sos-step">
            <div className="sos-step__num">5</div>
            <div>
              <p className="sos-step__title">Firmer, more reliable erections</p>
              <Prose size="base">
                Which is, mechanically, the whole thing: the system that produces
                an erection, tuned up rather than borrowed for an evening.
              </Prose>
            </div>
          </div>
        </div>
      </section>

      <section style={{ marginTop: "48px" }}>
        <h2 className="sos-h2" style={{ marginBottom: "16px" }}>
          What the trials measured
        </h2>
        <Prose size="base">
          Men in aerobic exercise trials reported better erectile function
          on average, with larger gains among those with worse symptoms at
          the start. Some studies comparing intervals with steady exercise
          measured how well arteries dilated. That tells us about blood
          vessels. It cannot tell us which workout improved erections more.
        </Prose>
      </section>

      <section style={{ marginTop: "44px" }}>
        <h2 className="sos-h2" style={{ marginBottom: "16px" }}>
          Where anaerobic work earns its place
        </h2>
        <Prose size="base">
          Lifting doesn&apos;t flush the endothelium the way intervals do, but it
          attacks the <strong>other</strong>{" "}drivers of erectile trouble. Resistance
          training strips visceral fat, sharpens{" "}
          <strong>insulin sensitivity</strong>, and supports{" "}
          <strong>testosterone</strong>{" "}and body composition: the metabolic ground
          erections grow in, and the same terrain behind{" "}
          <Link href="/learn/erectile-function-signal">erectile function as a signal</Link>.
          One nuance worth keeping honest: very heavy, breath-holding max efforts
          can stiffen arteries in the moment, so the win is <strong>consistent,
          hard, smart</strong>{" "}resistance work, not ego-max singles.
        </Prose>
      </section>

      <section style={{ marginTop: "44px" }}>
        <h2 className="sos-h2" style={{ marginBottom: "16px" }}>
          The caveat that comes first
        </h2>
        <div className="sos-card" style={{ borderLeft: "3px solid var(--sos-emergency)" }}>
          <Prose size="base">
            Here&apos;s the one that isn&apos;t optional. Erectile trouble is often
            the <strong>first warning of cardiovascular disease</strong>, the whole
            reason <Link href="/learn/erectile-function-signal">it&apos;s a signal</Link>.
            So the wrong move is to read this and sprint straight into all-out
            intervals with a heart nobody has checked. Get the{" "}
            <Link href="/learn/ed-workup">workup</Link>{" "}first, get cleared. Then
            train hard. The evaluation that protects you is the same one that finds
            what&apos;s driving the ED in the first place.
          </Prose>
        </div>
      </section>

      <section style={{ marginTop: "44px" }}>
        <h2 className="sos-h2" style={{ marginBottom: "16px" }}>
          The rest of the foundation
        </h2>
        <Prose size="base">
          Training is the lever, but it works inside a system. Sleep, cutting
          visceral fat, going easy on alcohol, and not smoking all feed the same
          vascular and metabolic machinery. Handle them and every session pays
          back more. None of it replaces a{" "}
          <Link href="/learn/pde5-lineup">pill</Link>{" "}when a pill is warranted; it
          just means fewer men need one, and the ones who do often need less.
        </Prose>
      </section>

      <section style={{ marginTop: "44px" }}>
        <h2 className="sos-h2" style={{ marginBottom: "16px" }}>
          The bottom line
        </h2>
        <Prose>
          Choose an activity you can keep doing safely. If you have heart
          disease or symptoms during exertion, talk with your clinician
          before increasing intensity. Persistent erection changes deserve
          an <Link href="/learn/ed-workup">evaluation</Link> even if you exercise.
        </Prose>
      </section>

      <div className="sos-card sos-card--deep journal-sources">
        <p className="sos-kicker" style={{ marginBottom: "10px" }}>
          Sources &amp; important note
        </p>
        <p className="sos-note" style={{ marginBottom: "12px" }}>
          Drawn from:{" "}
          <a href="https://pubmed.ncbi.nlm.nih.gov/37814532/" target="_blank" rel="noopener noreferrer">aerobic exercise &amp; erectile function (meta-analysis of RCTs)</a>;{" "}
          <a href="https://pubmed.ncbi.nlm.nih.gov/27707739/" target="_blank" rel="noopener noreferrer">physical activity &amp; ED (systematic review &amp; meta-analysis)</a>; and{" "}
          <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11502486/" target="_blank" rel="noopener noreferrer">HIIT vs. moderate-intensity training on vascular function</a>.
        </p>
        <p className="sos-note">
          Because erectile dysfunction can signal heart disease, clear a
          higher-intensity program with a licensed clinician first, especially if
          you have cardiovascular risk factors.
        </p>
      </div>

      <p className="sos-note" style={{ marginTop: "28px" }}>
        Looking at the experimental-drug version of this idea? Read the separate{" "}
        <Link href="/learn/atx-304">ATX-304 human-trial evidence audit</Link>{" "}before
        treating an &quot;exercise mimetic&quot; as a replacement for training.
      </p>
      <Faq slug="training-for-erections" />
      <RelatedArticles slug="training-for-erections" />
    </article>
  );
}
