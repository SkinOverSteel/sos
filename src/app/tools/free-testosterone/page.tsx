import { BindingDiagram } from "@/components/graphics/BindingDiagram";
import { ToolIcon } from "@/components/ToolIcon";
import type { Metadata } from "next";
import { LabsCallout } from "@/components/LabsCallout";
import Link from "next/link";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { FreeTestosteroneCalc } from "@/components/FreeTestosteroneCalc";
import { SITE } from "@/lib/site";
import { Prose } from "@/components/Prose";

const URL = `${SITE.url}/tools/free-testosterone`;

export const metadata: Metadata = {
  title: "Bioavailable testosterone calculator (Vermeulen)",
  description:
    "Bioavailable testosterone calculator: estimate free and bioavailable T from total T, SHBG, and albumin using the Vermeulen equation. Private, in-browser, built to take to your clinician.",
  alternates: { canonical: "/tools/free-testosterone" },
  openGraph: {
    title: "Bioavailable testosterone calculator (Vermeulen)",
    description:
      "Bioavailable testosterone calculator: estimate free and bioavailable T from total T, SHBG, and albumin using the Vermeulen equation. Private, in-browser, built to take to your clinician.",
    url: `${SITE.url}/tools/free-testosterone`,
    siteName: SITE.name,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bioavailable testosterone calculator (Vermeulen)",
    description:
      "Bioavailable testosterone calculator: estimate free and bioavailable T from total T, SHBG, and albumin using the Vermeulen equation. Private, in-browser, built to take to your clinician.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  name: "Bioavailable testosterone calculator (Vermeulen)",
  url: URL,
  description:
    "An interactive, private calculator for free and bioavailable testosterone from total testosterone, SHBG, and albumin, using the Vermeulen method.",
  about: { "@type": "MedicalCondition", name: "Hypogonadism" },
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
    { "@type": "ListItem", position: 3, name: "Bioavailable testosterone calculator" },
  ],
};

export default function FreeTestosteronePage() {
  return (
    <div className="sos-container">
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumbLd} />

      <nav aria-label="Breadcrumb" style={{ marginBottom: "14px" }}>
        <ol
          style={{
            listStyle: "none",
            display: "flex",
            gap: "8px",
            flexWrap: "wrap",
            margin: 0,
            padding: 0,
            fontFamily: "var(--sos-mono)",
            fontSize: "12px",
            letterSpacing: "0.06em",
            color: "var(--sos-text-lo)",
          }}
        >
          <li>
            <Link href="/" style={{ color: "var(--sos-text-md)", textDecoration: "none" }}>
              Home
            </Link>
          </li>
          <li aria-hidden="true">›</li>
          <li>
            <Link href="/tools" style={{ color: "var(--sos-text-md)", textDecoration: "none" }}>
              Tools
            </Link>
          </li>
          <li aria-hidden="true">›</li>
          <li aria-current="page" style={{ color: "var(--sos-text-lo)" }}>
            Bioavailable testosterone calculator
          </li>
        </ol>
      </nav>

      <p className="sos-kicker" style={{ marginBottom: "14px" }}>
        <ToolIcon slug="free-testosterone" className="instrument-mark" />Tools · <b>Calculator</b>
      </p>
      <h1 className="sos-h1" style={{ marginBottom: "18px" }}>
        Bioavailable testosterone calculator
      </h1>

      <Prose style={{ maxWidth: "60ch", marginBottom: "18px" }}>
        Most of your testosterone is bound up and unavailable: tightly to SHBG,
        loosely to albumin. <strong>Free</strong>{" "}and <strong>bioavailable</strong>{" "}
        testosterone are the fractions your body can actually use, and when SHBG runs
        high or low, a normal-looking total can hide the real story. This estimates
        both from your labs using the <strong>Vermeulen equation</strong>, the method
        that tracks closest to the gold standard.
      </Prose>

      <BindingDiagram />

      <FreeTestosteroneCalc />

      <LabsCallout variant="inputs" />

      <div className="sos-card sos-card--deep" style={{ marginTop: "44px" }}>
        <p className="sos-kicker" style={{ marginBottom: "10px" }}>
          Method &amp; important note
        </p>
        <p className="sos-note" style={{ marginBottom: "12px" }}>
          Calculated by the Vermeulen method:{" "}
          <a
            href="https://pubmed.ncbi.nlm.nih.gov/10523012/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Vermeulen A, et al. J Clin Endocrinol Metab. 1999
          </a>
          . It models testosterone&apos;s binding to SHBG and albumin; individual labs
          and calculators use slightly different constants, so treat the output as an
          estimate. Default albumin is 4.3 g/dL when left blank.
        </p>
        <p className="sos-note">
          Not a diagnosis and not medical advice. Whether a value is &quot;low&quot;
          depends on your total testosterone, your symptoms, and your lab&apos;s own
          reference range. Read it with a clinician.{" "}
          <Link href="/learn/read-your-labs">Read your labs</Link>{" "}walks through what
          each marker means.
        </p>
      </div>

      <Faq slug="free-testosterone" />
    </div>
  );
}
