import { ArticleShell, Section } from "@/components/ArticleShell";
import { articleSummary } from "@/lib/articles";
import type { Metadata } from "next";
import { LabsCallout } from "@/components/LabsCallout";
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

const articleDescription = articleSummary("testosterone-therapy");

export const metadata: Metadata = {
  title: "Testosterone therapy, done right",
  description: articleDescription,
  alternates: { canonical: "/learn/testosterone-therapy" },
  openGraph: {
    title: "Testosterone therapy, done right",
    description: articleDescription,
    url: `${SITE.url}/learn/testosterone-therapy`,
    siteName: SITE.name,
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "Testosterone therapy, done right",
    description: articleDescription,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  name: "Testosterone therapy, done right",
  url: `${SITE.url}/learn/testosterone-therapy`,
  description: articleDescription,
  about: { "@type": "MedicalTherapy", name: "Testosterone replacement therapy" },
  audience: { "@type": "Patient" },
};

export default function TestosteroneTherapyPage() {
  return (
    <ArticleShell slug="testosterone-therapy" className="sos-container">
      <JsonLd data={withReview(jsonLd, "testosterone-therapy")} />
      <Breadcrumbs slug="testosterone-therapy" />
      <p className="sos-kicker" style={{ marginBottom: "14px" }}>
        <b>Treatment &amp; pharmacology</b>
      </p>
      <h1 className="sos-h1" style={{ marginBottom: "18px" }}>
        Testosterone therapy, done right
      </h1>
      <ArticleMeta slug="testosterone-therapy" />

      <MorseSOS style={{ margin: "34px 0" }} />

      <Prose style={{ marginBottom: "40px" }}>
        Diagnosis starts with symptoms and consistently low testosterone
        on separate fasting morning tests. If you plan to conceive soon,
        discuss <Link href="/learn/trt-fertility">fertility before starting TRT</Link>.
        Ask who will monitor your response and blood count. [1, 2]
      </Prose>

      <Section title="What TRT is, and isn't">
        <Prose size="base">
          Testosterone replacement therapy restores a{" "}
          <strong>diagnosed deficiency</strong>{" "}back to a normal range, under
          monitoring. [3] That&apos;s it. It is not a performance stack, and
          &quot;normal&quot; is the target, not &quot;as high as possible.&quot;
          That distinction matters throughout treatment, and it&apos;s the
          thread running through the rest of this page.
        </Prose>
      </Section>

      <Section title="The diagnosis">
        <Prose size="base">
          A proper diagnosis rests on <strong>two low early-morning</strong>{" "}total
          testosterone measurements plus real symptoms. Not a single number, and
          not symptoms alone. <Link href="/labs#baseline">Baseline labs</Link>{" "}before starting typically include free
          and total testosterone, estradiol, hematocrit, and PSA. If you want to
          understand what those mean, that&apos;s exactly what{" "}
          <Link href="/learn/read-your-labs">read your labs</Link>{" "}is for, and{" "}
          <Link href="/learn/erectile-function-signal">why the workup matters</Link>{" "}
          in the first place.
        </Prose>
      </Section>

      <Section title="The monitoring that keeps it safe">
        <Prose size="base" style={{ marginBottom: "12px" }}>
          This is the non-negotiable part. TRT without monitoring is where it goes
          wrong. A good program tracks:
        </Prose>
        <ul className="sos-prose" style={list}>
          <li>
            <strong>Hematocrit</strong>: testosterone can thicken the blood
            (polycythemia). If it climbs too high (above ~54%), therapy is paused.{" "}
            <Link href="/learn/trt-high-hematocrit">The full hematocrit story</Link>,
            including what to ask your prescriber, has its own page.
          </li>
          <li>
            <strong>PSA</strong>: a prostate baseline in men over 40, watched for
            meaningful rises over time.
          </li>
          <li>
            <strong>Estradiol</strong>: checked especially with breast tenderness
            or gynecomastia.
          </li>
          <li>
            <strong>Lipids, blood pressure, and your testosterone level</strong>:
            reviewed periodically, typically at least annually once you&apos;re
            settled.
          </li>
        </ul>
        <Prose size="base" style={{ marginTop: "12px" }}>
          A legitimate prescriber does all of this by default, one of the green
          flags in <Link href="/learn/telemedicine-visit">what a good telemedicine visit looks like</Link>.
        </Prose>
      </Section>

      <Section title="Making it affordable: the legitimate levers">
        <ul className="sos-prose" style={list}>
          <li>
            <strong>Use your insurance benefit.</strong>{" "}When there&apos;s a
            documented deficiency, both TRT and its monitoring labs are frequently
            covered. That&apos;s what the benefit is for. If a medically-indicated
            claim is denied, your clinician can help you <strong>appeal</strong>{" "}
            with the documentation.
          </li>
          <li>
            <strong>Cash + coupon when it&apos;s cheaper.</strong>{" "}Generic
            injectable testosterone is inexpensive at cash price; discount coupons
            and transparent-pricing pharmacies often beat a copay outright (the
            same logic as <Link href="/learn/generic-pde5-value">generic PDE5, filled for less</Link>).
          </li>
          <li>
            <strong>Compounding pharmacies</strong>{" "}are a legitimate route for
            specific formulations a prescriber orders: certain concentrations,
            creams, or pellets. The <Link href="/directory">directory</Link>{" "}
            shows which licensing and testing criteria each one meets.
          </li>
        </ul>
        <p className="sos-note" style={{ marginTop: "14px" }}>
          The value is in paying less for the <strong style={{ color: "var(--sos-text-hi)" }}>same
          prescribed, monitored therapy</strong>, through your real benefits and
          honest cash pricing. It is never in skipping the diagnosis, the
          prescription, or the labs; those are the parts that keep you safe, not
          the parts to cut.
        </p>
      </Section>

      {/* The boundary */}
      <section style={{ marginTop: "44px" }}>
        <h2 className="sos-h2" style={{ marginBottom: "16px" }}>
          Where the line is: replacement vs. enhancement
        </h2>
        <div
          className="sos-card"
          style={{ borderLeft: "3px solid var(--sos-emergency)" }}
        >
          <Prose size="base" style={{ marginBottom: "12px" }}>
            Some clinics and gray-market sources blur TRT into anabolic stacking,
            adding nandrolone or other anabolic steroids on top. That is{" "}
            <strong>not hormone replacement</strong>. It&apos;s supraphysiological
            anabolic use, and the risk profile is a different animal:
          </Prose>
          <ul className="sos-prose" style={list}>
            <li>Sharply lowered HDL and raised LDL cholesterol.</li>
            <li>
              Hypertension, cardiomyopathy, and arrhythmia risk. Nandrolone
              specifically has been linked to ventricular fibrillation. [4]
            </li>
            <li>Testicular shrinkage and impaired fertility. [5]</li>
            <li>Controlled-substance territory, not routine care.</li>
          </ul>
          <Prose size="base" style={{ marginTop: "12px" }}>
            Replacement, monitored to a normal range, is legitimate medicine.
            Consolidating anabolics into a &quot;shopping experience&quot; is the
            enhancement path this site doesn&apos;t trade in: different thing,
            different risk, and squarely a conversation to have honestly with a
            clinician, not a cart to fill.
          </Prose>
        </div>
      </section>

      <Section title="The bottom line">
        <Prose>
          TRT done right is unglamorous: a real diagnosis, a prescription, and
          steady monitoring, made affordable through legitimate coverage and
          honest cash pricing. Put your symptoms, results and questions on an{" "}
          <Link href="/tools/appointment-sheet">appointment sheet</Link>{" "}before the
          first visit. The moment it turns into &quot;add some nandrolone
          to the order,&quot; it stops being replacement and becomes a different,
          riskier game. Keep it replacement.
        </Prose>
      </Section>

      <LabsCallout variant="monitoring" />

      <SourcesCard slug="testosterone-therapy" />
      <Faq slug="testosterone-therapy" />
      <RelatedArticles slug="testosterone-therapy" />
    </ArticleShell>
  );
}

const list: React.CSSProperties = {
  listStyle: "none",
  display: "flex",
  flexDirection: "column",
  gap: "12px",
  fontSize: "16px",
};
