import { GRADES } from "@/lib/grade-definitions";
import { EditorialFrame } from "@/components/EditorialFrame";
import type { Metadata } from "next";
import Link from "next/link";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { JsonLd } from "@/components/JsonLd";
import { SITE } from "@/lib/site";
import { Prose } from "@/components/Prose";

export const metadata: Metadata = {
  title: "How we review",
  description:
    "How Skin Over Steel grades evidence, checks sources, credits clinical reviewers and corrects errors, with each of the four evidence grades defined.",
  alternates: { canonical: "/methodology" },
  openGraph: {
    title: "How we review",
    description:
      "How Skin Over Steel grades evidence, checks sources, credits clinical reviewers and corrects errors, with each of the four evidence grades defined.",
    url: `${SITE.url}/methodology`,
    siteName: SITE.name,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "How we review",
    description:
      "How Skin Over Steel grades evidence, checks sources, credits clinical reviewers and corrects errors, with each of the four evidence grades defined.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "How we review: editorial and evidence standards",
  url: `${SITE.url}/methodology`,
  description:
    "How Skin Over Steel grades evidence, sources claims, reviews content, discloses money, and issues corrections.",
  datePublished: "2026-08-04",
  dateModified: "2026-12-15",
  publisher: { "@id": `${SITE.url}/#org` },
};

export default function MethodologyPage() {
  return (
    <div className="sos-container">
      <JsonLd data={jsonLd} />
      <p className="sos-kicker" style={{ marginBottom: "14px" }}>
        The standard
      </p>
      <h1 className="sos-h1" style={{ marginBottom: "18px" }}>
        How we review
      </h1>
      <EditorialFrame frame="hands" />

      <Prose style={{ marginBottom: "28px", maxWidth: "64ch" }}>
        Start with the claim you care about. The label tells you how much
        evidence supports it. The citations let you check what researchers
        measured and who took part.
      </Prose>

      <Section title="How we grade evidence">
        <Prose size="base" style={{ marginBottom: "22px" }}>
          Each article has a label for its main takeaway. Individual findings can
          have different levels of support, which we explain alongside the
          citations. High Risk flags potential harm.
        </Prose>
        <div className="sos-methodology-grades">
          {GRADES.map(({ grade, def }) => (
            <div
              key={grade}
              className="sos-card sos-methodology-grade"
            >
              <EvidenceBadge grade={grade} />
              <Prose size="sm">
                {def}
              </Prose>
            </div>
          ))}
        </div>
      </Section>

      <Section title="How we source">
        <Prose size="base">
          Claims trace back to <strong>named sources</strong> (clinical practice
          guidelines, peer-reviewed literature, and official prescriber or
          pharmacy documentation) cited on the page so you can check the
          original yourself. When the evidence is thin or contested, we say so
          and grade it down rather than rounding up to certainty.
        </Prose>
      </Section>

      <Section title="Who reviews it">
        <Prose size="base" style={{ marginBottom: "12px" }}>
          The editorial desk checks claims against the cited sources and
          dates each review. A medical review carries the clinician’s name
          and credentials.
        </Prose>
      </Section>

      <Section id="ethics" title="Editorial standards">
        <ul className="sos-prose" style={list}>
          <li><strong>Prescription treatment.</strong> We explain numbers in published patient handouts. Your prescriber handles the first in-office dose and decides how to adjust treatment.</li>
          <li><strong>Gray-market compounds.</strong> We cover the evidence and warning signs. We exclude suppliers and dosing instructions.</li>
          <li><strong>Risky procedures.</strong> We explain injuries and when to seek care. We leave technique to clinicians.</li>
          <li><strong>Language.</strong> We describe symptoms without shame and report the limits of a treatment alongside its benefits.</li>
          <li><strong>Independence.</strong> See <Link href="/disclosure">how we handle referral fees</Link>.</li>
          <li><strong>Urgent care.</strong> <Link href="/support">Get support now</Link> stays in the navigation on every page.</li>
        </ul>
      </Section>

      <Section id="corrections" title="Corrections">
        <Prose size="base">
          <a href="https://github.com/SkinOverSteel/sos/issues/new">Report an error on GitHub</a>.
          Include the page URL, the sentence in question, and a source we can check.
          Reports are public. Leave out names, lab reports, and personal health details.
        </Prose>
        <Prose size="base">
          We check the original source and publish material corrections on
          the affected page. When the evidence changes, we revisit the grade
          and update the review date.
        </Prose>
      </Section>

      <div className="sos-card sos-card--deep" style={{ marginTop: "44px" }}>
        <p className="sos-note">
          Skin Over Steel provides education, not medical advice. A clinician who knows your history can interpret your results.
        </p>
      </div>
    </div>
  );
}

const list: React.CSSProperties = {
  listStyle: "none",
  display: "flex",
  flexDirection: "column",
  gap: "12px",
  fontSize: "16px",
};

function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} style={{ marginTop: "44px" }}>
      <h2 className="sos-h2" style={{ marginBottom: "16px" }}>{title}</h2>
      {children}
    </section>
  );
}
