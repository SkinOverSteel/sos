import { ArticleShell } from "@/components/ArticleShell";
import { articleSummary } from "@/lib/articles";
import type { Metadata } from "next";
import { MorseSOS } from "@/components/MorseSOS";
import Link from "next/link";
import { ArticleMeta } from "@/components/ArticleMeta";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SourcesCard } from "@/components/SourcesCard";
import { RelatedArticles } from "@/components/RelatedArticles";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { withReview } from "@/lib/jsonld";
import { SITE } from "@/lib/site";
import { Prose } from "@/components/Prose";

const articleDescription = articleSummary("trt-fertility");

export const metadata: Metadata = {
  title: "TRT and fertility: what to discuss before starting",
  description: articleDescription,
  alternates: { canonical: "/learn/trt-fertility" },
  openGraph: {
    title: "TRT and fertility: what to discuss before starting",
    description: articleDescription,
    url: `${SITE.url}/learn/trt-fertility`,
    siteName: SITE.name,
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "TRT and fertility: what to discuss before starting",
    description: articleDescription,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  name: "TRT and fertility: what to discuss before starting",
  url: `${SITE.url}/learn/trt-fertility`,
  description: articleDescription,
  about: { "@type": "MedicalCondition", name: "Male infertility" },
  audience: { "@type": "Patient" },
};

export default function TrtFertilityPage() {
  return (
    <ArticleShell slug="trt-fertility" className="sos-container">
      <JsonLd data={withReview(jsonLd, "trt-fertility")} />
      <Breadcrumbs slug="trt-fertility" />
      <p className="sos-kicker" style={{ marginBottom: "14px" }}>
        <b>Treatment &amp; pharmacology</b>
      </p>
      <h1 className="sos-h1" style={{ marginBottom: "18px" }}>TRT and fertility: what to discuss before starting</h1>
      <ArticleMeta slug="trt-fertility" />

      <MorseSOS style={{ margin: "34px 0" }} />

      <Prose>
        If you’re planning to conceive soon, tell your prescriber before
        starting testosterone. The Endocrine Society recommends against TRT
        when you’re trying to have a child in the near future. [1] Already on
        treatment? Talk to your prescriber before changing it.
      </Prose>

      <section>
        <h2 className="sos-h2">Why a good blood result can hide a low sperm count</h2>
        <Prose size="base">
          Testosterone from outside the body can turn down the hormonal
          signals that tell the testicles to make testosterone and sperm.
          Your blood level can rise while sperm production falls, sometimes
          to zero. [2] A testosterone result cannot tell you your sperm count.
          And because suppression varies, TRT is unreliable as birth control.
        </Prose>
      </section>

      <section>
        <h2 className="sos-h2">If you want children later</h2>
        <Prose size="base">
          Ask whether a semen analysis and sperm banking make sense before
          treatment. Recovery after stopping can take months or longer.
          Estimates from contraceptive studies in healthy volunteers may
          not apply to someone who already had low testosterone or has
          used TRT for years. [4] A return of sperm does not guarantee pregnancy.
        </Prose>
      </section>

      <section>
        <h2 className="sos-h2">What to bring to a fertility visit</h2>
        <Prose size="base">
          Bring any semen analyses, hormone results and a list of medicines
          with start dates. Tell the clinician when you hope to conceive.
          Ask what might be causing the low testosterone and which options
          fit your goals. A reproductive urologist can explain whether a
          medicine such as hCG is appropriate and how to check the response.
          No add-on reliably preserves fertility for everyone. [3]
        </Prose>
        <Prose size="base">
          See how clinicians <Link href="/learn/testosterone-therapy">confirm
          testosterone deficiency</Link> and <Link href="/learn/read-your-labs">interpret hormone results</Link>.
        </Prose>
      </section>

      <p className="sos-prose sos-prose--base">
        If you’ve heard that mesterolone protects fertility, read{" "}
        <Link href="/learn/proviron-underground">what the fertility trials found</Link>.
      </p>

      <SourcesCard slug="trt-fertility" />

      <Faq slug="trt-fertility" />
      <RelatedArticles slug="trt-fertility" />
    </ArticleShell>
  );
}
