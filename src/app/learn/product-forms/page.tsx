import type { Metadata } from "next";
import Link from "next/link";
import { MorseSOS } from "@/components/MorseSOS";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { ArticleMeta } from "@/components/ArticleMeta";
import { JsonLd } from "@/components/JsonLd";
import { withReview } from "@/lib/jsonld";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { RelatedArticles } from "@/components/RelatedArticles";
import { Faq } from "@/components/Faq";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "What you're actually buying: forms, quality & red flags",
  description:
    "How to check a pharmacy license, read an injectable medication label and recognize warning signs before using a vial.",
  alternates: { canonical: "/learn/product-forms" },
  openGraph: {
    title: "What you're actually buying",
    description:
      "How to check a pharmacy license, read an injectable medication label and recognize warning signs before using a vial.",
    url: `${SITE.url}/learn/product-forms`,
    siteName: SITE.name,
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "What you're actually buying",
    description:
      "How to check a pharmacy license, read an injectable medication label and recognize warning signs before using a vial.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  name: "What you're actually buying: forms, quality & red flags",
  url: `${SITE.url}/learn/product-forms`,
  description:
    "How to check a pharmacy license, read an injectable medication label and recognize warning signs before using a vial.",
  audience: { "@type": "Patient" },
};

export default function ProductFormsPage() {
  return (
    <article className="sos-container">
      <JsonLd data={withReview(jsonLd, "product-forms")} />
      <Breadcrumbs slug="product-forms" />
      <p className="sos-kicker" style={{ marginBottom: "14px" }}>
        <b>Quality &amp; safety</b>
      </p>
      <h1 className="sos-h1" style={{ marginBottom: "18px" }}>
        What you&apos;re actually buying
      </h1>
      <ArticleMeta slug="product-forms" />

      <MorseSOS style={{ margin: "34px 0" }} />

      <p className="sos-prose" style={{ marginBottom: "40px" }}>
        A sealed vial can contain a powder or a liquid. Neither form proves
        what is inside or whether it is sterile. Check who dispensed it,
        whether the label matches your prescription and how it was stored.
      </p>

      <Section title="The three forms you'll encounter">
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <FormCard
            label="Lyophilized vial (freeze-dried powder)"
            tone="ok"
            body="Freeze-drying leaves a powder. The correct mixing liquid, storage conditions and use-by date depend on the product. Ask the dispensing pharmacist for the instructions specific to your prescription."
          />
          <FormCard
            label="Reconstituted / pre-mixed solution"
            tone="ok"
            body="A pharmacy may dispense a liquid. Check the concentration and storage instructions. If a shipment arrives warm when it should be cold, hold off on using it and contact the pharmacy."
          />
          <FormCard
            label={'"Ziplock of premix" / unlabeled vials'}
            tone="bad"
            body={
              'Without a verifiable source and label, you cannot confirm the contents, strength or storage history. Do not inject an unidentified product or one labeled "for research use only."'
            }
          />
        </div>
      </Section>

      <Section title="What to verify and when to stop">
        <div
          style={{
            display: "grid",
            gap: "16px",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          }}
        >
          <div className="sos-card sos-card--deep">
            <p
              className="sos-kicker"
              style={{ color: "var(--sos-grade-established)", marginBottom: "12px" }}
            >
              Checks to make
            </p>
            <ul className="sos-prose" style={flagList}>
              <li>Pharmacy label with your name and an Rx number</li>
              <li>Drug, strength, lot/batch, and beyond-use date printed on it</li>
              <li>Reached you through a prescription and a licensed pharmacy</li>
              <li>Tamper-evident seal; cold chain when required</li>
              <li>A named pharmacist you can actually call</li>
            </ul>
          </div>
          <div className="sos-card sos-card--deep">
            <p
              className="sos-kicker"
              style={{ color: "var(--sos-emergency)", marginBottom: "12px" }}
            >
              Red: walk away
            </p>
            <ul className="sos-prose" style={flagList}>
              <li>&quot;Research use only / not for human consumption&quot;</li>
              <li>No prescription and no licensed pharmacy involved</li>
              <li>No independent potency/purity testing (or a vendor&apos;s own unverifiable &quot;COA&quot;)</li>
              <li>Ziplock or hand-labeled, paid to an anonymous seller</li>
              <li>&quot;Figure the dose out yourself&quot;</li>
            </ul>
          </div>
        </div>
      </Section>

      <Section title="The three you asked about, specifically">
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <CompoundRow grade="established" name="Trimix">
            Trimix is a compounded prescription medicine. Memorial Sloan
            Kettering advises refrigerating Trimix and protecting it from
            light. Confirm the storage instructions and beyond-use date
            with the dispensing pharmacist.
          </CompoundRow>
          <CompoundRow grade="established" name="Bremelanotide (PT-141)">
            The FDA approved <strong>Vyleesi</strong> for certain premenopausal
            women with acquired, generalized hypoactive sexual desire disorder.
            Use in men is off-label and the evidence is emerging. The approval
            does not extend to compounded bremelanotide.
          </CompoundRow>
          <CompoundRow grade="emerging" name="Retatrutide">
            Retatrutide is investigational. The FDA says it cannot be used in
            compounding under federal law. <strong>There is no legitimate
            pharmacy channel for it.</strong> Check the FDA update below
            for changes in approval status.
          </CompoundRow>
        </div>
      </Section>

      <Section title="The bottom line">
        <p className="sos-prose">
          Verify the pharmacy through your state board of pharmacy. A license
          gives you a way to check who dispensed the medicine. Compounded
          drugs do not undergo FDA review for safety, effectiveness or
          quality before sale. If the label or storage history raises
          questions, contact the pharmacist before using the product.
          For another example of misleading packaging, see{" "}
          <Link href="/learn/honey-packets">honey packets</Link>.
        </p>
      </Section>

      <div className="sos-card sos-card--deep journal-sources">
        <p className="sos-kicker" style={{ marginBottom: "10px" }}>
          Sources
        </p>
        <p className="sos-note">
          <a href="https://www.fda.gov/drugs/human-drug-compounding/compounding-and-fda-questions-and-answers">FDA guidance on compounded drugs</a> ·{" "}
          <a href="https://www.fda.gov/drugs/besaferx-your-source-online-pharmacy-information/besaferx-resources-consumers">FDA pharmacy license lookup resources</a> ·{" "}
          <a href="https://www.fda.gov/drugs/postmarket-drug-safety-information-patients-and-providers/fdas-concerns-unapproved-glp-1-drugs-used-weight-loss">FDA update on unapproved GLP-1 drugs and retatrutide</a> ·{" "}
          <a href="https://www.mskcc.org/cancer-care/patient-education/penile-injection-therapy">Memorial Sloan Kettering guidance on Trimix storage</a> ·{" "}
          <a href="https://dailymed.nlm.nih.gov/dailymed/lookup.cfm?setid=8c9607a2-5b57-4a59-b159-cf196deebdd9">Vyleesi prescribing information on DailyMed</a>
        </p>
        <p className="sos-kicker" style={{ margin: "20px 0 10px" }}>
          Important note
        </p>
        <p className="sos-note">
          This page is general education, not medical advice, and is not an
          endorsement of any unapproved or off-label use. Product availability and
          approval status change over time. Verify current status, and make
          decisions with a licensed clinician.
        </p>
      </div>
      <Faq slug="product-forms" />
      <RelatedArticles slug="product-forms" />
    </article>
  );
}

const flagList: React.CSSProperties = {
  listStylePosition: "inside",
  display: "flex",
  flexDirection: "column",
  gap: "8px",
  fontSize: "15.5px",
  lineHeight: 1.5,
};

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section style={{ marginTop: "40px" }}>
      <h2 className="sos-h2" style={{ marginBottom: "16px" }}>
        {title}
      </h2>
      {children}
    </section>
  );
}

function FormCard({
  label,
  body,
  tone,
}: {
  label: string;
  body: string;
  tone: "ok" | "bad";
}) {
  const accent =
    tone === "bad" ? "var(--sos-emergency)" : "var(--sos-text-lo)";
  return (
    <div
      className="sos-card"
      style={{ borderLeft: `3px solid ${accent}` }}
    >
      <h3
        className="sos-h2"
        style={{ fontSize: "13px", color: accent, marginBottom: "8px" }}
      >
        {label}
      </h3>
      <p className="sos-prose" style={{ fontSize: "16px" }}>
        {body}
      </p>
    </div>
  );
}

function CompoundRow({
  name,
  grade,
  children,
}: {
  name: string;
  grade: "established" | "emerging" | "anecdote" | "high-risk";
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        paddingLeft: "18px",
        borderLeft: "2px solid var(--sos-line)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          flexWrap: "wrap",
          marginBottom: "8px",
        }}
      >
        <span
          className="sos-h2"
          style={{ fontSize: "15px", textTransform: "none" }}
        >
          {name}
        </span>
        <EvidenceBadge grade={grade} />
      </div>
      <p className="sos-prose" style={{ fontSize: "16px" }}>
        {children}
      </p>
    </div>
  );
}
