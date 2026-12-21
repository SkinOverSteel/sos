import { ArticleShell } from "@/components/ArticleShell";
import { articleSummary } from "@/lib/articles";
import type { Metadata } from "next";
import { MorseSOS } from "@/components/MorseSOS";
import Link from "next/link";
import { ArticleMeta } from "@/components/ArticleMeta";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SourcesCard } from "@/components/SourcesCard";
import { RelatedArticles } from "@/components/RelatedArticles";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { KeyTakeaways } from "@/components/KeyTakeaways";
import { Callout } from "@/components/Callout";
import { withReview } from "@/lib/jsonld";
import { SITE } from "@/lib/site";
import { Prose } from "@/components/Prose";

const articleDescription = articleSummary("hard-flaccid");

export const metadata: Metadata = {
  title: "Hard flaccid syndrome: what's known, what isn't",
  description: articleDescription,
  alternates: { canonical: "/learn/hard-flaccid" },
  openGraph: {
    title: "Hard flaccid syndrome: what's known, what isn't",
    description: articleDescription,
    url: `${SITE.url}/learn/hard-flaccid`,
    siteName: SITE.name,
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "Hard flaccid syndrome: what's known, what isn't",
    description: articleDescription,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  name: "Hard flaccid syndrome: what's known, what isn't",
  url: `${SITE.url}/learn/hard-flaccid`,
  description: articleDescription,
  about: { "@type": "MedicalCondition", name: "Hard flaccid syndrome" },
  audience: { "@type": "Patient" },
};

export default function HardFlaccidPage() {
  return (
    <ArticleShell slug="hard-flaccid" className="sos-container">
      <JsonLd data={withReview(jsonLd, "hard-flaccid")} />
      <Breadcrumbs slug="hard-flaccid" />
      <p className="sos-kicker" style={{ marginBottom: "14px" }}>
        <b>Conditions</b>
      </p>
      <h1 className="sos-h1" style={{ marginBottom: "18px" }}>
        Hard flaccid syndrome: what&apos;s known, what isn&apos;t
      </h1>
      <ArticleMeta
        slug="hard-flaccid"
        gradeNote="The direct evidence is a handful of small case series and reports, barely above anecdote; the grade reflects that honestly."
      />

      <MorseSOS style={{ margin: "34px 0" }} />

      <p className="sos-lead" style={{ marginBottom: "32px" }}>
        Hard flaccid syndrome is a name the forums gave a cluster of symptoms
        before medicine had one. If you&apos;ve found your way here frightened by
        what you read online, the most useful thing we can offer is a clear-eyed
        version: what men actually report, how little is genuinely <em>known</em>,
        and the specific point at which this becomes a reason to see someone
        rather than to keep searching.
      </p>

      <Callout label="Read this first">
        <Prose size="base" style={{ margin: 0 }}>
          This page deliberately does <strong>not</strong> give a self-treatment
          routine. No exercises, no massage, no techniques. The leading
          theory involves the pelvic floor, and unsupervised routines are a
          plausible way to make things worse. The honest, safer path is an
          evaluation with a clinician and a pelvic-floor physical therapist. If
          pain is significant or getting worse, that&apos;s a reason to be seen.
        </Prose>
      </Callout>

      <KeyTakeaways
        items={[
          <>Hard flaccid syndrome is <strong>poorly defined and barely studied</strong>. There is no validated diagnostic standard and no proven cure.</>,
          <>The reported pattern: a firm, shrunken, or semi-rigid flaccid penis, often with reduced sensation and weaker erections, frequently dating to a specific injury.</>,
          <>The leading theories are <strong>pelvic-floor overactivity</strong> and a vascular/nerve component, hypotheses from small studies, not settled fact.</>,
          <>No self-applied protocol is validated. The most-supported (still limited) approach is multimodal care led by a clinician and a pelvic-floor PT.</>,
        ]}
      />

      <section style={{ marginTop: "48px" }}>
        <h2 className="sos-h2" style={{ marginBottom: "16px" }}>
          What men describe
        </h2>
        <Prose size="base" style={{ marginBottom: "18px" }}>
          The reports are reasonably consistent even though the science
          isn&apos;t. Men describe a flaccid penis that feels firmer, shorter, or
          semi-rigid rather than soft; reduced sensation or a cold feeling;
          weaker or less reliable erections; and often a discomfort or ache in
          the penis or pelvic floor. A great many trace the onset to a specific
          event, an injury during sex, or aggressive manual stretching or
          clamping techniques. Anxiety is almost always part of the picture by
          the time someone is reading about it, and that&apos;s not a character
          flaw; it&apos;s a predictable response to a scary, poorly explained
          symptom.
        </Prose>
        <Prose size="base">
          None of that is a diagnosis you can give yourself. Several of these
          symptoms overlap with conditions that <em>are</em> well understood, including{" "}
          <Link href="/learn/peyronies-disease">Peyronie&apos;s</Link>,{" "}
          <Link href="/learn/venous-leak">venous leak</Link>, pelvic-floor pain
          syndromes, nerve issues, which is one more reason a real
          evaluation beats a forum label.
        </Prose>
      </section>

      <section style={{ marginTop: "44px" }}>
        <h2 className="sos-h2" style={{ marginBottom: "16px" }}>
          How thin the evidence really is
        </h2>
        <Prose size="base" style={{ marginBottom: "18px" }}>
          This is the part most pages skip, so we&apos;ll be blunt about it. A
          2020 review that went looking for the literature found only sixteen
          articles and concluded the condition was poorly recognized and
          not well defined. [1] Since then the published evidence has grown only to a
          handful of small case series and case reports [2], plus qualitative
          analyses of online forum posts. There is no large, controlled study,
          no agreed diagnostic test, and no treatment with real trial evidence
          behind it. That is precisely why this carries the{" "}
          <strong>Emerging</strong> grade and sits close to anecdote: not because
          the men reporting it aren&apos;t suffering, but because the science to
          explain and treat it barely exists yet.
        </Prose>
        <Prose size="base">
          The leading theories are reasonable but unproven: an overactive,
          chronically tense pelvic floor, possibly combined with a vascular or
          nerve component, often set off by trauma. Treat those as working
          hypotheses, not answers, and treat anyone selling a guaranteed
          cure with deep suspicion.
        </Prose>
      </section>

      <section style={{ marginTop: "44px" }}>
        <h2 className="sos-h2" style={{ marginBottom: "16px" }}>
          What actually helps, as far as anyone can tell
        </h2>
        <Prose size="base" style={{ marginBottom: "18px" }}>
          With the honest caveat that the evidence is weak, the approaches with
          the most support are <strong>multimodal and supervised</strong>:
        </Prose>
        <ul className="sos-prose" style={{ fontSize: "16px", paddingLeft: "22px", marginBottom: "18px", display: "grid", gap: "8px" }}>
          <li>Assessment and treatment with a <strong>pelvic-floor physical therapist</strong>, who can judge whether the muscles are overactive and guide anything targeting them safely.</li>
          <li>A urologist to rule out the well-defined conditions it mimics, and to coordinate care.</li>
          <li><strong>Pain management and anxiety support</strong>, because the stress loop is real and worsens the experience.</li>
        </ul>
        <Prose size="base">
          What&apos;s conspicuously <em>not</em> on that list is a do-it-yourself
          exercise routine from a video or a thread. The same pelvic floor that
          may be driving the symptoms is the one those routines act on, and
          getting it wrong can entrench the problem. Supervision is the safeguard,
          not a formality.
        </Prose>
      </section>

      <section style={{ marginTop: "44px" }}>
        <h2 className="sos-h2" style={{ marginBottom: "16px" }}>
          When to be seen
        </h2>
        <Prose>
          Sooner rather than later, especially if there&apos;s pain, if it
          started after an injury, or if the anxiety is taking over. A urologist
          plus a pelvic-floor physical therapist is the pairing to ask for. You
          are not &ldquo;overreacting&rdquo; by getting it evaluated &mdash;
          you&apos;re doing the one thing the internet can&apos;t: getting
          examined by someone who can tell this apart from the conditions it
          resembles. If the distress is heavy,{" "}
          <Link href="/support">support is here too</Link>.
        </Prose>
      </section>

      <SourcesCard slug="hard-flaccid" />

      <Faq slug="hard-flaccid" />
      <RelatedArticles slug="hard-flaccid" />
    </ArticleShell>
  );
}
