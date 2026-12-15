import { EmergencyNotice } from "@/components/EmergencyNotice";
import type { Metadata } from "next";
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

const summary = "Go to the emergency department now for an erection lasting 4 hours or longer or severe pain sooner. Learn why blood flow matters and what the ER team checks.";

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
    <article className="sos-container">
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
        An erection lasting four hours needs emergency care even if it doesn’t hurt. Blood flow can already
        be impaired before then. You can’t tell how much oxygen is reaching
        the tissue by checking the time or judging the pain.
      </Prose>

      <section>
        <h2 className="sos-h2">What to say at triage</h2>
        <Prose size="base">
          “My erection started around ___ and hasn’t gone down.” Tell staff
          about pain, sickle cell disease, injuries and any medicines you took.
          If you used <Link href="/learn/penile-injections">an injection for ED</Link>,
          tell them when and how much. Go even if you don’t have the vial.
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
          permanent damage. Even if many hours have passed, go now.
        </Prose>
      </section>

      <section style={{ marginTop: "40px" }}>
        <h2 className="sos-h2">How the ER checks blood flow</h2>
        <Prose size="base">
          The team examines you and may test a small blood sample from the
          penis or use ultrasound. These tests help distinguish trapped blood
          from a different problem, such as excess blood flow after an injury.
          When blood is trapped, treatment to restore circulation is urgent.
          Read about <Link href="/support">emergency treatment and support</Link>.
        </Prose>
      </section>

      <div className="sos-card sos-card--deep journal-sources">
        <p className="sos-kicker" style={{ marginBottom: "10px" }}>
          Sources &amp; important note
        </p>
        <p className="sos-note" style={{ marginBottom: "12px" }}>
          <a href="https://www.nhs.uk/conditions/priapism-painful-erections/">NHS guidance on priapism and sickle cell disease</a>,{" "}
          <a href="https://uroweb.org/guidelines/sexual-and-reproductive-health/chapter/priapism">EAU guidance on priapism</a>.{" "}
          Drawn from: the{" "}
          <a href="https://www.auanet.org/guidelines-and-quality/guidelines/diagnosis-and-management-of-priapism-aua/smsna-guideline-(2022)" target="_blank" rel="noopener noreferrer">AUA/SMSNA Priapism Guideline (2022)</a>{" "}
          and its evidence tables (Zacharakis et al., Bennett &amp; Mulhall,
          Ortac et al.); the{" "}
          <a href="https://dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=a295fc1e-d82c-4f44-bc2d-a552bf594c98" target="_blank" rel="noopener noreferrer">CAVERJECT (alprostadil) FDA label</a>; and the{" "}
          <a href="https://www.ncbi.nlm.nih.gov/books/NBK542217/" target="_blank" rel="noopener noreferrer">StatPearls: Alprostadil</a>{" "}
          overview.
        </p>
        <p className="sos-note">
          Seek emergency care even if you are unsure when the erection began and it may already have lasted four hours.
        </p>
      </div>

      <p className="sos-note" style={{ marginTop: "24px" }}>
        <strong>Safety correction</strong> · The earlier timeline implied that loss of blood flow began at four hours. It can begin sooner. We removed the fixed timetable for injury.
      </p>

      <Faq slug="priapism-clock" />
      <RelatedArticles slug="priapism-clock" />
    </article>
  );
}
