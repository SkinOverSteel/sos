import { CostOfCareLink } from "@/components/CostOfCareLink";
import { PAGE_DATES } from "@/lib/page-dates";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { ToolShell } from "@/components/ToolShell";
import Link from "next/link";
import { MorseSOS } from "@/components/MorseSOS";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { TreatmentCostCalc } from "@/components/TreatmentCostCalc";
import { SITE } from "@/lib/site";
import { Prose } from "@/components/Prose";

const URL = `${SITE.url}/tools/treatment-cost`;

export const metadata: Metadata = pageMetadata({
  title: "ED and TRT cost calculator",
  description: "Compare annual costs for ED medication or testosterone therapy, including visits, lab work and supplies. Pin a quote to compare prices.",
  path: "/tools/treatment-cost",
  ownCard: true,
  shareTitle: "Treatment cost estimator for ED and TRT",
});

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  name: "Treatment cost estimator for ED and TRT",
  url: URL,
  description:
    "An interactive, private estimator for the yearly cost of erectile-dysfunction medication or testosterone replacement therapy across the legitimate channels.",
  about: [
    { "@type": "MedicalCondition", name: "Erectile dysfunction" },
    { "@type": "MedicalCondition", name: "Hypogonadism" },
  ],
  audience: { "@type": "Patient" },
  author: { "@id": `${SITE.url}/#org` },
  publisher: { "@id": `${SITE.url}/#org` },
  isPartOf: { "@type": "WebSite", "@id": `${SITE.url}/#website` },
  inLanguage: "en-US",
  dateModified: PAGE_DATES["/tools/treatment-cost"],
};

const breadcrumbLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
    { "@type": "ListItem", position: 2, name: "Tools", item: `${SITE.url}/tools` },
    { "@type": "ListItem", position: 3, name: "Treatment cost estimator" },
  ],
};

export default function TreatmentCostPage() {
  return (
    <ToolShell
      slug="treatment-cost"
      kind="Calculator"
      title="Treatment cost estimator"
      crumb="Treatment cost estimator"
    >
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumbLd} />

      <Prose style={{ maxWidth: "60ch", marginBottom: "18px" }}>
        Compare a year of ED medication or testosterone therapy. Enter your quotes for medication, visits, lab work and supplies to see how the totals differ.
      </Prose>

      <MorseSOS style={{ margin: "28px 0 34px" }} />

      <TreatmentCostCalc />
      <p className="sos-note no-print">Gathering figures for the year? Start with <CostOfCareLink stage="prices" />.</p>
      <p className="sos-note no-print">For lab work, open <a href="/lab-bill" target="_blank" rel="noopener noreferrer">The Lab Bill Nobody Explained</a> in a new tab to compare itemized estimates.</p>
      <p className="sos-note no-print">Pricing the same prescription at different pharmacies? Open <a href="/prescription-price-gap" target="_blank" rel="noopener noreferrer">The Prescription Price Gap</a> in a new tab to compare fills and fees.</p>

      <div className="sos-card sos-card--deep" style={{ marginTop: "44px" }}>
        <p className="sos-kicker" style={{ marginBottom: "10px" }}>
          Where the defaults come from
        </p>
        <p className="sos-note" style={{ marginBottom: "12px" }}>
          Tablet and vial defaults are midpoints of public 2026 U.S. cash-price listings
          (
          <a href="https://www.goodrx.com/testosterone-cypionate" target="_blank" rel="noopener noreferrer">
            GoodRx
          </a>
          ,{" "}
          <a href="https://www.singlecare.com/prescription/testosterone-cypionate" target="_blank" rel="noopener noreferrer">
            SingleCare
          </a>
          ). Lab, consult and subscription ranges match{" "}
          <Link href="/learn/what-it-costs">what it costs</Link>. The compounding-pharmacy
          line reflects a pattern that shows up consistently in practice: when a prescriber
          routes a testosterone cypionate script to a compounding pharmacy they work with,
          the cash price typically lands 10–20% under retail, and the same pharmacy can fill
          the ancillaries and other oil-based esters or blends the prescriber writes. That
          is a legitimate, prescription-only channel, not a sourcing tip.
        </p>
        <p className="sos-note">
          Not a quote. Which channel, which drug and which dose
          are your prescriber’s decisions. Bring the printout to that conversation.{" "}
          <Link href="/learn/product-forms">Product forms</Link>{" "}explains why the
          cheapest vial with no pharmacy behind it is the most expensive one.
        </p>
      </div>

      <Faq slug="treatment-cost" />
    </ToolShell>
  );
}
