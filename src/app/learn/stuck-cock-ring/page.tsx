import { EmergencyNotice } from "@/components/EmergencyNotice";
import type { Metadata } from "next";
import Link from "next/link";
import { MorseSOS } from "@/components/MorseSOS";
import { ArticleMeta } from "@/components/ArticleMeta";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { RelatedArticles } from "@/components/RelatedArticles";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { withReview } from "@/lib/jsonld";
import { SITE } from "@/lib/site";
import { Prose } from "@/components/Prose";

const summary = "If a ring is stuck on your penis, go to the emergency department now. Learn what to say at triage and how the team checks for injury.";

export const metadata: Metadata = {
  title: "Stuck cock ring? Go to the ER now",
  description: summary,
  alternates: { canonical: "/learn/stuck-cock-ring" },
  openGraph: {
    title: "Stuck cock ring? Go to the ER now",
    description: summary,
    url: `${SITE.url}/learn/stuck-cock-ring`,
    siteName: SITE.name,
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "Stuck cock ring? Go to the ER now",
    description: summary,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  name: "Stuck cock ring? Go to the ER now",
  url: `${SITE.url}/learn/stuck-cock-ring`,
  description: summary,
  about: { "@type": "MedicalCondition", name: "Penile strangulation" },
  audience: { "@type": "Patient" },
};

export default function StuckCockRingPage() {
  return (
    <article className="sos-container">
      <JsonLd data={withReview(jsonLd, "stuck-cock-ring")} />
      <EmergencyNotice ring />
      <Breadcrumbs slug="stuck-cock-ring" />
      <p className="sos-kicker" style={{ marginBottom: "14px" }}>
        <b>Quality &amp; safety</b>
      </p>
      <h1 className="sos-h1" style={{ marginBottom: "18px" }}>
        Stuck cock ring? Go to the ER now
      </h1>
      <ArticleMeta slug="stuck-cock-ring" />

      <MorseSOS style={{ margin: "34px 0" }} />

      <Prose style={{ marginBottom: "24px" }}>
        At triage, you can simply say, “There’s a ring around my penis
        and I can’t remove it.” Tell staff how long it’s been on and
        whether you have numbness, swelling, a change in color or trouble
        urinating. It’s okay if you don’t know exactly when it went on.
      </Prose>

      <section>
        <h2 className="sos-h2">Why a stuck ring needs immediate care</h2>
        <Prose size="base">
          A tight ring can trap blood and fluid. As tissue swells, the ring
          squeezes harder and can cut off the supply of fresh blood.
          Loss of sensation can mean injury even when pain fades.
          The time limits for a device you can remove and the advice for{" "}
          <Link href="/learn/priapism-clock">a prolonged erection</Link> do
          not apply to a trapped ring.
        </Prose>
      </section>

      <section style={{ marginTop: "40px" }}>
        <h2 className="sos-h2">What the emergency team will do</h2>
        <Prose size="base">
          Staff check circulation and sensation, treat pain and choose a way
          to remove the ring that protects the skin underneath. They may
          call a urologist. After removal, they check for tissue injury and
          problems passing urine. Ask what follow-up you need before you leave.
        </Prose>
      </section>

      <div className="sos-card sos-card--deep journal-sources">
        <p className="sos-kicker" style={{ marginBottom: "10px" }}>
          Sources &amp; important note
        </p>
        <p className="sos-note" style={{ marginBottom: "12px" }}>
          Drawn from:{" "}
          <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6362780/" target="_blank" rel="noopener noreferrer">Sarkar et al., penile strangulation and removal by aspiration and string method (Urol Ann, 2019)</a>;{" "}
          <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3784970/" target="_blank" rel="noopener noreferrer">vacuum erection device review, 30-minute constriction-ring ischemia (Sex Med Rev)</a>;{" "}
          <a href="https://academic.oup.com/smr/article/13/2/172/8016502" target="_blank" rel="noopener noreferrer">Wang, vacuum erectile devices (Sex Med Rev, 2025)</a>;{" "}
          <a href="https://medlineplus.gov/ency/patientinstructions/000985.htm" target="_blank" rel="noopener noreferrer">MedlinePlus: vacuum erectile devices</a>.
        </p>
        <p className="sos-note">
          Reports of individual injuries cannot establish a safe waiting period. A stuck ring alone warrants emergency care.
        </p>
      </div>

      <p className="sos-note" style={{ marginTop: "24px" }}>
        <strong>Safety correction</strong> · We removed the comparison with the four-hour threshold for priapism. A trapped ring needs immediate care.
      </p>

      <Faq slug="stuck-cock-ring" />
      <RelatedArticles slug="stuck-cock-ring" />
    </article>
  );
}
