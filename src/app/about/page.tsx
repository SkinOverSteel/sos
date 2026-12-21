import { EditorialFrame } from "@/components/EditorialFrame";
import type { Metadata } from "next";
import { MorseSOS } from "@/components/MorseSOS";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { SITE } from "@/lib/site";
import { Prose } from "@/components/Prose";

export const metadata: Metadata = {
  title: "About",
  description:
    "Skin Over Steel helps men prepare for a visit about erections, testosterone, or treatment side effects, with evidence-graded education.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About",
    description:
      "Skin Over Steel helps men prepare for a visit about erections, testosterone, or treatment side effects, with evidence-graded education.",
    url: `${SITE.url}/about`,
    siteName: SITE.name,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "About",
    description:
      "Skin Over Steel helps men prepare for a visit about erections, testosterone, or treatment side effects, with evidence-graded education.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: "About Skin Over Steel",
  url: `${SITE.url}/about`,
  description:
    "Evidence-graded men's sexual-health education and a transparent provider directory.",
  publisher: { "@id": `${SITE.url}/#org` },
};

export default function AboutPage() {
  return (
    <div className="sos-container">
      <JsonLd data={jsonLd} />
      <p className="sos-kicker" style={{ marginBottom: "14px" }}>
        About
      </p>
      <h1 className="sos-h1" style={{ marginBottom: "18px" }}>
        About Skin Over Steel
      </h1>
      <EditorialFrame frame="neck" />

      <MorseSOS style={{ margin: "30px 0 40px" }} />

      <Prose style={{ marginBottom: "40px" }}>
        You remembered the question on the drive home. How long should the
        medicine take to work? Which blood test did the clinic order? What
        counts as a side effect worth calling about?
      </Prose>
      <Prose>
        Skin Over Steel helps you put those questions into words and bring
        them back to the person treating you. A search for an answer can
        quickly turn into a sales funnel. Our{" "}
        <Link href="/methodology#ethics">editorial standards</Link> explain
        where we draw the line.
      </Prose>

      <Section title="What’s here">
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <Link href="/learn" className="sos-card" style={{ display: "block", textDecoration: "none" }}>
            <h3 className="sos-h2" style={{ fontSize: "16px", textTransform: "none", marginBottom: "6px" }}>
              The library →
            </h3>
            <Prose size="sm">
              Evidence-graded articles: why erectile function is a signal
              worth answering, how to read your labs, how the treatments work,
              what they should cost, and how to spot legitimate care.
            </Prose>
          </Link>
          <Link href="/tools" className="sos-card" style={{ display: "block", textDecoration: "none" }}>
            <h3 className="sos-h2" style={{ fontSize: "16px", textTransform: "none", marginBottom: "6px" }}>
              The tools →
            </h3>
            <Prose size="sm">
              A validated erectile-function score, a bioavailable testosterone
              calculator, a treatment cost estimator, and a printable
              appointment sheet. They run in your browser. Some results are saved there for visit prep.
            </Prose>
          </Link>
          <Link href="/near-me" className="sos-card" style={{ display: "block", textDecoration: "none" }}>
            <h3 className="sos-h2" style={{ fontSize: "16px", textTransform: "none", marginBottom: "6px" }}>
              Near me →
            </h3>
            <Prose size="sm">
              The nearest clinics, prescribers, and licensed compounding
              pharmacies for any US zip, built from public registries.
            </Prose>
          </Link>
          <Link href="/log" className="sos-card" style={{ display: "block", textDecoration: "none" }}>
            <h3 className="sos-h2" style={{ fontSize: "16px", textTransform: "none", marginBottom: "6px" }}>
              The Log →
            </h3>
            <Prose size="sm">
              A private tracker for one prescribed protocol, from baseline to
              outcome, with a one-page summary for your clinician.
            </Prose>
          </Link>
          <Link href="/directory" className="sos-card" style={{ display: "block", textDecoration: "none" }}>
            <h3 className="sos-h2" style={{ fontSize: "16px", textTransform: "none", marginBottom: "6px" }}>
              The directory →
            </h3>
            <Prose size="sm">
              Compare telemedicine providers and compounding pharmacies.
            </Prose>
          </Link>
        </div>
      </Section>

      <Section title="The name">
        <Prose>
          Skin over steel. Warm and human, layered over something engineered
          and hard. The dots and dashes (··· ––– ···) spell SOS in Morse code.
        </Prose>
      </Section>

    </div>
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
