import type { Metadata } from "next";
import { ToolShell } from "@/components/ToolShell";
import { MorseSOS } from "@/components/MorseSOS";
import Link from "next/link";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { ShimTool } from "@/components/ShimTool";
import { SITE } from "@/lib/site";
import { Prose } from "@/components/Prose";

const URL = `${SITE.url}/tools/erectile-function-score`;

export const metadata: Metadata = {
  title: "SHIM questionnaire (IIEF-5) and PDF score",
  description:
    "Complete the five-question SHIM (IIEF-5) privately in your browser. Print your score or save a PDF to discuss with your clinician.",
  alternates: { canonical: "/tools/erectile-function-score" },
  openGraph: {
    title: "SHIM score (IIEF-5): erectile function self-check",
    description:
      "Complete the five-question SHIM (IIEF-5) privately in your browser. Print your score or save a PDF to discuss with your clinician.",
    url: `${SITE.url}/tools/erectile-function-score`,
    siteName: SITE.name,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SHIM score (IIEF-5): erectile function self-check",
    description:
      "Complete the five-question SHIM (IIEF-5) privately in your browser. Print your score or save a PDF to discuss with your clinician.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  name: "SHIM score (IIEF-5): erectile function self-check",
  url: URL,
  description:
    "An interactive, private self-check for erectile function based on the validated 5-item International Index of Erectile Function (IIEF-5 / SHIM).",
  about: { "@type": "MedicalCondition", name: "Erectile dysfunction" },
  audience: { "@type": "Patient" },
  author: { "@id": `${SITE.url}/#org` },
  publisher: { "@id": `${SITE.url}/#org` },
  isPartOf: { "@type": "WebSite", "@id": `${SITE.url}/#website` },
  inLanguage: "en-US",
};

const breadcrumbLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
    { "@type": "ListItem", position: 2, name: "Tools", item: `${SITE.url}/tools` },
    { "@type": "ListItem", position: 3, name: "SHIM score (IIEF-5)" },
  ],
};

export default function ErectileFunctionScorePage() {
  return (
    <ToolShell
      slug="erectile-function-score"
      kind="Self-assessment"
      title="SHIM score (IIEF-5)"
    >
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumbLd} />

      <Prose style={{ maxWidth: "60ch", marginBottom: "18px" }}>
        This is the <strong>IIEF-5</strong>, also called the SHIM, a five-question
        screen that clinicians use to gauge erectile function. It takes about two
        minutes. It won&apos;t diagnose anything; what it does is turn a vague worry
        into a number you can actually bring to a clinician, and point you at the
        right next step.
      </Prose>

      <MorseSOS style={{ margin: "28px 0 34px" }} />

      <p className="sos-note mb-5">After scoring, choose <strong>Print / save as PDF</strong> for a copy of your result.
        On a shared device, check where the file will be saved.</p>
      <ShimTool />

      <div className="sos-card sos-card--deep" style={{ marginTop: "44px" }}>
        <p className="sos-kicker" style={{ marginBottom: "10px" }}>
          Source &amp; important note
        </p>
        <p className="sos-note" style={{ marginBottom: "12px" }}>
          The instrument is the 5-item International Index of Erectile Function
          (IIEF-5 / SHIM):{" "}
          <a
            href="https://pubmed.ncbi.nlm.nih.gov/10637462/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Rosen RC, et al. Int J Impot Res. 1999
          </a>
          . Scoring bands follow the validated cut-points; see also{" "}
          <a
            href="https://www.ncbi.nlm.nih.gov/books/NBK562253/"
            target="_blank"
            rel="noopener noreferrer"
          >
            StatPearls: Erectile Dysfunction
          </a>
          .
        </p>
        <p className="sos-note">
          A screening score is not a diagnosis. It can&apos;t
          examine you, and it can&apos;t see the cause. Diagnosis and treatment
          belong to a licensed clinician:{" "}
          <Link href="/learn/ed-workup">the workup</Link>{" "}is how the cause actually
          gets found.
        </p>
      </div>

      <Faq slug="erectile-function-score" />
    </ToolShell>
  );
}
