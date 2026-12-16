import type { Metadata } from "next";
import Link from "next/link";
import { ArticleMeta } from "@/components/ArticleMeta";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { MorseSOS } from "@/components/MorseSOS";
import { RelatedArticles } from "@/components/RelatedArticles";
import { withReview } from "@/lib/jsonld";
import { SITE } from "@/lib/site";
import { Prose } from "@/components/Prose";

const SLUG = "testosterone-test-cost";
const TITLE = "What a testosterone blood test costs without insurance";
const DESCRIPTION =
  "How to budget for two morning draws, compare assay methods, and check the full self-pay price.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `/learn/${SLUG}` },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE.url}/learn/${SLUG}`,
    siteName: SITE.name,
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  name: TITLE,
  url: `${SITE.url}/learn/${SLUG}`,
  description: DESCRIPTION,
  audience: { "@type": "Patient" },
};

const list: React.CSSProperties = {
  listStyle: "none",
  display: "flex",
  flexDirection: "column",
  gap: "12px",
  fontSize: "16px",
};

export default function TestosteroneTestCostPage() {
  return (
    <article className="sos-container">
      <JsonLd data={withReview(jsonLd, SLUG)} />
      <Breadcrumbs slug={SLUG} />
      <p className="sos-kicker" style={{ marginBottom: "14px" }}>
        <b>Money &amp; value</b>
      </p>
      <h1 className="sos-h1" style={{ marginBottom: "18px" }}>
        What a testosterone blood test costs without insurance
      </h1>
      <ArticleMeta slug={SLUG} />

      <MorseSOS style={{ margin: "34px 0" }} />

      <Prose style={{ marginBottom: "16px" }}>
        A quote for one blood draw can understate what a workup costs.
        If the first result is low, ask what a second morning test will cost,
        including the order and collection fees.{" "}
        <a href="https://hormonepanel.com/compare">Compare current self-pay prices on hormonepanel.com</a>.
      </Prose>
      <section style={{ marginTop: "44px" }}>
        <h2 className="sos-h2" style={{ marginBottom: "16px" }}>
          Which test you need
        </h2>
        <ul className="sos-prose" style={list}>
          <li>
            <strong>Total testosterone is the starting point.</strong>{" "}It is
            the number a diagnosis is built on.
          </li>
          <li>
            <strong>Budget for two draws, not one.</strong>{" "}A diagnosis needs
            a consistently low level, measured early in the morning on two
            separate days. One low result is a reason to repeat the test, not
            an answer.
          </li>
          <li>
            <strong>SHBG is worth adding when the total is borderline.</strong>{" "}
            With total testosterone, SHBG and albumin you can{" "}
            <Link href="/tools/free-testosterone">estimate free testosterone</Link>{" "}
            yourself, which is what the larger panels are selling.
          </li>
          <li>
            <strong>Check the assay, not just the price.</strong>{" "}For total
            testosterone the method to want is mass spectrometry (LC-MS/MS); for
            free testosterone, equilibrium dialysis or a calculated value, not
            the cheaper &ldquo;direct&rdquo; immunoassay. <Link href="/learn/read-your-labs">Read your labs</Link> explains why
            the method changes how much the number is worth.
          </li>
        </ul>
        <Prose size="base" style={{ marginTop: "14px" }}>
          Ask which additional tests would affect your treatment. See{" "}
          <Link href="/labs#baseline">the lab checklists</Link>, with the
          reason for each line.
        </Prose>
      </section>

      <section style={{ marginTop: "44px" }}>
        <h2 className="sos-h2" style={{ marginBottom: "16px" }}>
          What moves the price
        </h2>
        <ul className="sos-prose" style={list}>
          <li>
            <strong>Fees on top of the sticker.</strong>{" "}Check whether the physician order and blood draw are included.
          </li>
          <li>
            <strong>Single test or panel.</strong>{" "}Check which markers the panel adds and whether your clinician needs them.
          </li>
          <li>
            <strong>Going through a clinic.</strong>{" "}Ask for an itemized quote
            and check whether it includes a visit or a repeat draw.{" "}
            <Link href="/learn/what-it-costs">What it costs</Link> walks the
            whole stack.
          </li>
          <li>
            <strong>Insurance.</strong>{" "}Ask your insurer about coverage
            and any deductible. With{" "}
            coverage, a clinician&apos;s order may cost you less than
            self-pay. See{" "}
            <Link href="/learn/testosterone-therapy">testosterone therapy, done right</Link>.
          </li>
        </ul>
      </section>

      <section style={{ marginTop: "44px" }}>
        <h2 className="sos-h2" style={{ marginBottom: "16px" }}>
          What the result is for
        </h2>
        <Prose>
          A number you ordered yourself is a baseline to bring to a clinician,
          not a diagnosis and not a reason to start anything. Reference ranges
          differ by lab and assay, and symptoms and the trend decide what a
          value means.{" "}
          <Link href="/learn/read-your-labs">Read your labs</Link> explains
          the markers, and{" "}
          <Link href="/tools/appointment-sheet">the appointment sheet</Link>{" "}
          puts your results and questions on one page for the visit.
        </Prose>
      </section>


      <div className="sos-card sos-card--deep journal-sources">
        <p className="sos-kicker" style={{ marginBottom: "10px" }}>
          Sources &amp; important note
        </p>
        <p className="sos-note" style={{ marginBottom: "12px" }}>
          The two-draw, early-morning standard and the role of
          free testosterone are from Bhasin S, et al.{" "}
          <a href="https://www.endocrine.org/clinical-practice-guidelines/testosterone-therapy">Endocrine Society guideline on testosterone therapy</a>,{" "}
          <a href="https://pubmed.ncbi.nlm.nih.gov/29562364/" target="_blank" rel="noopener noreferrer">
            Endocrine Society Clinical Practice Guideline, J Clin Endocrinol
            Metab. 2018;103(5):1715&ndash;1744
          </a>
          .
        </p>
        <p className="sos-note">
          Prices vary by state and can change without notice.
        </p>
      </div>
      <Faq slug={SLUG} />
      <RelatedArticles slug={SLUG} />
    </article>
  );
}
