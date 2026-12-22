import { ArticleShell } from "@/components/ArticleShell";
import { articleSummary } from "@/lib/articles";
import { EmergencyNotice } from "@/components/EmergencyNotice";
import type { Metadata } from "next";
import Link from "next/link";
import { MorseSOS } from "@/components/MorseSOS";
import { ArticleMeta } from "@/components/ArticleMeta";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SourcesCard } from "@/components/SourcesCard";
import { RelatedArticles } from "@/components/RelatedArticles";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { withReview } from "@/lib/jsonld";
import { SITE } from "@/lib/site";
import { Prose } from "@/components/Prose";

const summary = articleSummary("priapism-clock");

export const metadata: Metadata = {
  title: "The priapism clock: when to go to the ER",
  description: summary,
  alternates: { canonical: "/learn/priapism-clock" },
  openGraph: {
    title: "The priapism clock: when to go to the ER",
    description: summary,
    url: `${SITE.url}/learn/priapism-clock`,
    siteName: SITE.name,
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "The priapism clock: when to go to the ER",
    description: summary,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  name: "The priapism clock: when to go to the ER",
  url: `${SITE.url}/learn/priapism-clock`,
  description: summary,
  about: { "@type": "MedicalCondition", name: "Priapism" },
  audience: { "@type": "Patient" },
};

export default function PriapismClockPage() {
  return (
    <ArticleShell slug="priapism-clock" className="sos-container">
      <JsonLd data={withReview(jsonLd, "priapism-clock")} />
      <EmergencyNotice />
      <Breadcrumbs slug="priapism-clock" />
      <p className="sos-kicker" style={{ marginBottom: "14px" }}>
        <b>Quality &amp; safety</b>
      </p>
      <h1 className="sos-h1" style={{ marginBottom: "18px" }}>
        The priapism clock: when to go to the ER
      </h1>
      <ArticleMeta slug="priapism-clock" />

      <MorseSOS style={{ margin: "34px 0" }} />

      <Prose style={{ marginBottom: "24px" }}>
        An erection lasting four hours needs emergency care even if it doesn’t hurt. [1, 3, 4] Blood flow can already
        be impaired before then. You can’t tell how much oxygen is reaching
        the tissue by checking the time or judging the pain.
      </Prose>

      <section>
        <h2 className="sos-h2">What to say at triage</h2>
        <Prose size="base">
          “My erection started around ___ and hasn’t gone down.” Tell staff
          about pain, sickle cell disease, injuries and any medicines you took. [2, 3]
          If you used <Link href="/learn/penile-injections">an injection for ED</Link>,
          tell them when and how much. [3, 5] Go even if you don’t have the vial.
        </Prose>
      </section>

      <section style={{ marginTop: "40px" }}>
        <h2 className="sos-h2">Why time matters</h2>
        <Prose size="base">
          In ischemic priapism, blood gets trapped in the penis. As oxygen
          falls, the smooth muscle that makes erections possible can scar.
          The longer blood flow stays blocked, the greater the risk of lasting
          erectile dysfunction. Studies of people who needed surgery after
          prolonged episodes cannot predict when an individual will suffer
          permanent damage (Zacharakis et al., Bennett &amp; Mulhall, Ortac et al.). [3] Even if many hours have passed, go now.
        </Prose>
      </section>

      <section style={{ marginTop: "40px" }}>
        <h2 className="sos-h2">How the ER checks blood flow</h2>
        <Prose size="base">
          The team examines you and may test a small blood sample from the
          penis or use ultrasound. These tests help distinguish trapped blood
          from a different problem, such as excess blood flow after an injury.
          When blood is trapped, treatment to restore circulation is urgent. [2, 3]
          Read about <Link href="/support">emergency treatment and support</Link>.
        </Prose>
      </section>

      <SourcesCard slug="priapism-clock" />

      <p className="sos-note" style={{ marginTop: "24px" }}>
        <strong>Safety correction</strong> · The earlier timeline implied that loss of blood flow began at four hours. It can begin sooner. We removed the fixed timetable for injury.
      </p>

      <Faq slug="priapism-clock" />
      <RelatedArticles slug="priapism-clock" />
    </ArticleShell>
  );
}
