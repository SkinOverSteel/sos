import { ArticleShell } from "@/components/ArticleShell";
import { articleSummary } from "@/lib/articles";
import type { Metadata } from "next";
import { MorseSOS } from "@/components/MorseSOS";
import Link from "next/link";
import { ArticleMeta } from "@/components/ArticleMeta";
import { withReview } from "@/lib/jsonld";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SourcesCard } from "@/components/SourcesCard";
import { RelatedArticles } from "@/components/RelatedArticles";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { SITE } from "@/lib/site";
import { Prose } from "@/components/Prose";

const articleDescription = articleSummary("generic-pde5-value");

export const metadata: Metadata = {
  title: "Generic PDE5, filled for less",
  description: articleDescription,
  alternates: { canonical: "/learn/generic-pde5-value" },
  openGraph: {
    title: "Generic PDE5, filled for less",
    description: articleDescription,
    url: `${SITE.url}/learn/generic-pde5-value`,
    siteName: SITE.name,
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "Generic PDE5, filled for less",
    description: articleDescription,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  name: "Generic PDE5, filled for less",
  url: `${SITE.url}/learn/generic-pde5-value`,
  description: articleDescription,
  audience: { "@type": "Patient" },
};

export default function GenericPde5ValuePage() {
  return (
    <ArticleShell slug="generic-pde5-value" className="sos-container">
      <JsonLd data={withReview(jsonLd, "generic-pde5-value")} />
      <Breadcrumbs slug="generic-pde5-value" />
      <p className="sos-kicker" style={{ marginBottom: "14px" }}>
        <b>Money &amp; value</b>
      </p>
      <h1 className="sos-h1" style={{ marginBottom: "18px" }}>
        Generic PDE5, filled for less
      </h1>
      <ArticleMeta slug="generic-pde5-value" />

      <MorseSOS style={{ margin: "34px 0" }} />

      <Prose style={{ marginBottom: "40px" }}>
        A price per tablet and a price for a whole refill can sound
        hundreds of dollars apart. Ask both pharmacies to quote the same
        drug, strength and number of tablets. Include shipping and any fee
        you have to pay to get the prescription.
      </Prose>

      <Section title="What does each tablet cost?">
        <Prose size="base">
          Imagine a $30 fill for ten tablets with free shipping. That’s
          $3 per tablet. A $24 fill for ten with $8 shipping comes to $3.20
          per tablet. These are examples. Check current local quotes and
          compare the cash price with your insurance copay.
        </Prose>
        <Prose size="base">
          For a subscription, ask how often you’ll be charged and whether
          visits are included. Check <Link href="/learn/telemedicine-visit">who
          writes the prescription</Link> and whether you can fill it elsewhere.
          Try <Link href="/guides/labs-and-cost/ed-medication-pricing">a full year of costs side by side</Link>.
        </Prose>
      </Section>

      <Section title="Would a 90-day fill save you money?">
        <Prose size="base">
          A conference abstract comparing pharmacy prices found savings
          on 90-day fills of sildenafil and tadalafil at Cost Plus Drugs. [1]
          Those were prices at the time of the study. For your prescription,
          compare one 90-day quote with three 30-day fills, including each
          delivery fee. [2] For as-needed use, check the actual tablet count.
        </Prose>
        <Prose size="base">
          If you’re still working out whether the medicine helps, ask about
          a smaller first fill. If you plan to keep taking it, review
          <Link href="/learn/pde5-long-term"> long-term use</Link> with your prescriber.
        </Prose>
      </Section>

      <Section title="Can I split this exact tablet?">
        <Prose size="base">
          Ask your prescriber and pharmacist before splitting tablets. [3]
          Bring the package so they can check the manufacturer, strength
          and labeling. Check again if the pharmacy changes brands. A
          different <Link href="/learn/product-forms">formulation</Link> can
          change how the medicine is delivered.
        </Prose>
      </Section>

      <SourcesCard slug="generic-pde5-value" />
      <Faq slug="generic-pde5-value" />
      <RelatedArticles slug="generic-pde5-value" />
    </ArticleShell>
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
