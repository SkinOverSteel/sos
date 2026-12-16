import type { Metadata } from "next";
import { MorseSOS } from "@/components/MorseSOS";
import Link from "next/link";
import { ArticleMeta } from "@/components/ArticleMeta";
import { withReview } from "@/lib/jsonld";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { RelatedArticles } from "@/components/RelatedArticles";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { SITE } from "@/lib/site";
import { Prose } from "@/components/Prose";

export const metadata: Metadata = {
  title: "Generic PDE5, filled for less",
  description:
    "Compare generic sildenafil or tadalafil prices for the same strength and quantity, including shipping, visits and recurring fees.",
  alternates: { canonical: "/learn/generic-pde5-value" },
  openGraph: {
    title: "Generic PDE5, filled for less",
    description:
    "Compare generic sildenafil or tadalafil prices for the same strength and quantity, including shipping, visits and recurring fees.",
    url: `${SITE.url}/learn/generic-pde5-value`,
    siteName: SITE.name,
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "Generic PDE5, filled for less",
    description:
    "Compare generic sildenafil or tadalafil prices for the same strength and quantity, including shipping, visits and recurring fees.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  name: "Generic PDE5, filled for less",
  url: `${SITE.url}/learn/generic-pde5-value`,
  description:
    "Compare generic sildenafil or tadalafil prices for the same strength and quantity, including shipping, visits and recurring fees.",
  audience: { "@type": "Patient" },
};

export default function GenericPde5ValuePage() {
  return (
    <article className="sos-container">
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

      <Section title="The 90-day lever">
        <Prose size="base">
          For a steady long-term user, a <strong>90-day supply</strong>{" "}of a
          generic almost always beats three separate 30-day fills on a per-dose
          basis, and it&apos;s where the transparent pharmacies price most
          aggressively. If you take it routinely, ask your prescriber to write the
          script for 90 days.
        </Prose>
      </Section>

      <Section title="Why a higher strength can cost less per dose">
        <Prose size="base" style={{ marginBottom: "12px" }}>
          Here&apos;s the part people mean by &quot;the alpha,&quot; and it&apos;s
          real. But read the whole thing. Generic ED tablets are often priced{" "}
          <strong>similarly across strengths</strong>: a higher-strength tablet
          can cost about the same as a lower one, so per dose it can be far
          cheaper. Splitting a scored tablet is a well-known cost tactic that can
          cut a monthly bill by up to half.
        </Prose>
        <Prose size="base" style={{ marginBottom: "12px" }}>
          Two honest caveats keep this from being a free-for-all:
        </Prose>
        <ul className="sos-prose" style={list}>
          <li>
            <strong>It&apos;s drug- and strength-specific.</strong>{" "}The flat-price
            pattern holds for sildenafil, but not always for tadalafil: at some
            pharmacies the 10&nbsp;mg costs several times the 5&nbsp;mg, so
            splitting saves nothing. Check before you assume.
          </li>
          <li>
            <strong>The dose stays with your prescriber.</strong>{" "}Only certain
            scored, immediate-release tablets are appropriate to split, your
            prescription has to be written for it, and a pharmacist should confirm
            the tablet is splittable. That&apos;s the conversation to have. Not a
            recipe to run on your own.
          </li>
        </ul>
      </Section>

      <Section title="Only if you're already prescribed it">
        <Prose>
          This is about paying less for a <em>legitimate prescription</em>, not a
          reason to self-source from a{" "}
          <Link href="/learn/product-forms">gray-market vial</Link>{" "}or to
          self-escalate. Long-term use, daily dosing, and any interaction with
          blood-pressure medication still need the supervision covered in{" "}
          <Link href="/learn/pde5-long-term">PDE5 inhibitors, long term</Link>, and
          the emerging vascular upside there isn&apos;t a DIY reason to take more.
          Fill it smart; let your clinician set the dose.
        </Prose>
      </Section>

      <Section title="The bottom line">
        <Prose>
          The free alpha isn&apos;t a trick: it&apos;s that the medicine is cheap
          and honest pharmacies exist to prove it. Shop the cash price, buy the
          90-day generic, and let your prescriber decide the strength. The value is
          real and fully legitimate.
        </Prose>
      </Section>

      <div className="sos-card sos-card--deep journal-sources">
        <p className="sos-kicker" style={{ marginBottom: "10px" }}>
          Sources &amp; important note
        </p>
        <p className="sos-note" style={{ marginBottom: "12px" }}>
          Drawn from:{" "}
          <a href="https://academic.oup.com/jsm/article/21/Supplement_1/qdae001.155/7600827" target="_blank" rel="noopener noreferrer">J. Sexual Medicine: savings with Cost Plus pharmacy for ED</a>;{" "}
          <a href="https://www.costplusdrugs.com/" target="_blank" rel="noopener noreferrer">Mark Cuban Cost Plus Drugs</a>; and{" "}
          <a href="https://www.goodrx.com/healthcare-access/research/differences-in-erectile-dysfunction-medication-prices" target="_blank" rel="noopener noreferrer">GoodRx: ED medication price differences &amp; pill-splitting</a>.
        </p>
        <p className="sos-note">
          Prices vary and change; splitting and dosing
          decisions belong with your prescriber and pharmacist. We have no paid
          relationship with any pharmacy named here.
        </p>
      </div>
      <Faq slug="generic-pde5-value" />
      <RelatedArticles slug="generic-pde5-value" />
    </article>
  );
}

const list: React.CSSProperties = {
  listStyle: "none",
  display: "flex",
  flexDirection: "column",
  gap: "14px",
  fontSize: "16px",
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginTop: "44px" }}>
      <h2 className="sos-h2" style={{ marginBottom: "16px" }}>{title}</h2>
      {children}
    </section>
  );
}
