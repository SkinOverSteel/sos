import type { Metadata } from "next";
import { LabsCallout } from "@/components/LabsCallout";
import Link from "next/link";
import { MorseSOS } from "@/components/MorseSOS";
import { ArticleMeta } from "@/components/ArticleMeta";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { RelatedArticles } from "@/components/RelatedArticles";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { withReview } from "@/lib/jsonld";
import { SITE } from "@/lib/site";
import { Prose } from "@/components/Prose";

export const metadata: Metadata = {
  title:
    "High hematocrit on TRT: what to ask your prescriber",
  description: "A rising hematocrit on testosterone therapy needs a prescriber review. Learn what to ask about your blood count, other causes and the limits of blood donation.",
  alternates: { canonical: "/learn/trt-high-hematocrit" },
  openGraph: {
    title: "High hematocrit on TRT: what to ask your prescriber",
    description: "A rising hematocrit on testosterone therapy needs a prescriber review. Learn what to ask about your blood count, other causes and the limits of blood donation.",
    url: `${SITE.url}/learn/trt-high-hematocrit`,
    siteName: SITE.name,
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "High hematocrit on TRT: what to ask your prescriber",
    description: "A rising hematocrit on testosterone therapy needs a prescriber review. Learn what to ask about your blood count, other causes and the limits of blood donation.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  name: "High hematocrit on TRT: what to ask your prescriber",
  url: `${SITE.url}/learn/trt-high-hematocrit`,
  description: "A rising hematocrit on testosterone therapy needs a prescriber review. Learn what to ask about your blood count, other causes and the limits of blood donation.",
  about: { "@type": "MedicalCondition", name: "Secondary erythrocytosis (testosterone-induced)" },
  audience: { "@type": "Patient" },
};

export default function TrtHighHematocritPage() {
  return (
    <article className="sos-container">
      <JsonLd data={withReview(jsonLd, "trt-high-hematocrit")} />
      <Breadcrumbs slug="trt-high-hematocrit" />
      <p className="sos-kicker" style={{ marginBottom: "14px" }}>
        <b>Treatment &amp; pharmacology</b>
      </p>
      <h1 className="sos-h1" style={{ marginBottom: "18px" }}>High hematocrit on TRT: what to ask your prescriber</h1>
      <ArticleMeta slug="trt-high-hematocrit" />

      <MorseSOS style={{ margin: "34px 0" }} />

      <Prose>
        If your hematocrit is 54% or higher while you’re taking testosterone,
        contact your prescriber promptly. Follow any urgent instructions
        from the lab. Don’t adjust treatment or schedule blood donations on
        your own. Chest pain, sudden shortness of breath or sudden weakness
        on one side of your body needs emergency care now.
      </Prose>

      <section>
        <h2 className="sos-h2">What changed on the blood count?</h2>
        <Prose size="base">
          Hematocrit is the percentage of blood volume taken up by red
          cells. Testosterone can increase their production. The number can
          also rise when you’re dehydrated. Bring your complete blood count
          (CBC), earlier results and the dates of any prescription changes.
          Ask how the trend compares with your level before treatment.
        </Prose>
      </section>

      <section>
        <h2 className="sos-h2">What will the prescriber check?</h2>
        <Prose size="base">
          The Endocrine Society recommends checking hematocrit before TRT,
          again at three to six months and then annually. Above 54%, its
          guidance calls for the clinician to pause therapy until the level
          falls to a safe range and evaluate low oxygen levels and sleep
          apnea. The clinician may restart at a lower dose. A flag below
          that threshold still deserves review in context.
        </Prose>
        <Prose size="base">
          Mention loud snoring, pauses in breathing during sleep or daytime
          sleepiness. Ask when to repeat the CBC and who will contact you
          with the result. Read about <Link href="/learn/sleep-and-erections">sleep apnea</Link> and{" "}
          <Link href="/learn/testosterone-therapy">monitoring on TRT</Link>.
        </Prose>
      </section>

      <section>
        <h2 className="sos-h2">Can I just donate blood?</h2>
        <Prose size="base">
          Removing blood can lower the count temporarily. In a Canadian
          review of 39 donors on TRT, 12 of the 27 repeat donors (44%)
          still had hemoglobin of at least 180 g/L at later visits. That’s
          a result from a small group of donors. It cannot tell you how
          often to donate or whether you should donate at all.
        </Prose>
        <Prose size="base">
          Therapeutic phlebotomy is a medical procedure. Repeated blood
          removal can deplete iron. Tell your clinician about past donations
          and ask whether to check ferritin, a marker of iron stores.
          Discuss your <Link href="/learn/read-your-labs">lab results</Link> before
          starting iron or changing treatment.
        </Prose>
      </section>

      <LabsCallout variant="monitoring" />

      <div className="sos-card sos-card--deep journal-sources">
        <p className="sos-kicker" style={{ marginBottom: "10px" }}>
          Sources &amp; important note
        </p>
        <p className="sos-note" style={{ marginBottom: "12px" }}>
          <a href="https://www.endocrine.org/clinical-practice-guidelines/testosterone-therapy">Endocrine Society guideline on testosterone therapy</a>,{" "}
          <a href="https://academic.oup.com/jcem/article/103/5/1715/4939465">Bhasin et al., monitoring guidance, Table 9</a>,{" "}
          <a href="https://pubmed.ncbi.nlm.nih.gov/24158761/">Bachman et al., testosterone and red cell production</a>,{" "}
          <a href="https://pubmed.ncbi.nlm.nih.gov/28150363/">Delage et al., blood donation and testosterone replacement therapy</a>.
        </p>
        <p className="sos-note">
          Correction · Our earlier discussion overstated the reliability
          of repeated donation and understated the role of dose review.
          The donor study cannot establish a personal treatment plan.
        </p>
      </div>

      <Faq slug="trt-high-hematocrit" />
      <RelatedArticles slug="trt-high-hematocrit" />
    </article>
  );
}
