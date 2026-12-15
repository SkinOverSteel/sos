import { EmergencyNotice } from "@/components/EmergencyNotice";
import type { Metadata } from "next";
import { MorseSOS } from "@/components/MorseSOS";
import Link from "next/link";
import { ArticleMeta } from "@/components/ArticleMeta";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { RelatedArticles } from "@/components/RelatedArticles";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { withReview } from "@/lib/jsonld";
import { SITE } from "@/lib/site";
import { Prose } from "@/components/Prose";

const summary = "How prescribers choose and monitor penile injections for ED. Go to the emergency department now for an erection lasting 4 hours or longer or severe pain sooner.";

export const metadata: Metadata = {
  title: "Penile injections, when pills aren't enough",
  description: summary,
  alternates: { canonical: "/learn/penile-injections" },
  openGraph: {
    title: "Penile injections, when pills aren't enough",
    description: summary,
    url: `${SITE.url}/learn/penile-injections`,
    siteName: SITE.name,
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "Penile injections, when pills aren't enough",
    description: summary,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  name: "Penile injections, when pills aren't enough",
  url: `${SITE.url}/learn/penile-injections`,
  description: summary,
  about: { "@type": "MedicalTherapy", name: "Intracavernosal injection therapy" },
  audience: { "@type": "Patient" },
};

export default function PenileInjectionsPage() {
  return (
    <article className="sos-container">
      <JsonLd data={withReview(jsonLd, "penile-injections")} />
      <EmergencyNotice />
      <Breadcrumbs slug="penile-injections" />
      <p className="sos-kicker" style={{ marginBottom: "14px" }}>
        <b>Treatment &amp; pharmacology</b>
      </p>
      <h1 className="sos-h1" style={{ marginBottom: "18px" }}>
        Penile injections, when pills aren&apos;t enough
      </h1>
      <ArticleMeta slug="penile-injections" />

      <MorseSOS style={{ margin: "34px 0" }} />

      <Prose style={{ marginBottom: "40px" }}>
        If pills haven’t helped or you can’t take them, a urologist may
        offer penile injections. Before deciding, ask what the first office
        visit involves and what to do if an erection lasts longer than expected.
      </Prose>

      <section>
        <h2 className="sos-h2" style={{ marginBottom: "6px" }}>
          The treatment ladder
        </h2>
        <p className="sos-note" style={{ marginBottom: "22px" }}>
          ED care escalates in steps. Pills are just the first rung.
        </p>
        <div className="sos-steps">
          <div className="sos-steps__rail" aria-hidden="true" />

          <div className="sos-step">
            <div className="sos-step__num">1</div>
            <div>
              <p className="sos-step__title">First line: the pills</p>
              <Prose size="base">
                <Link href="/learn/pde5-lineup">PDE5 inhibitors</Link>{" "}work for the
                majority of men, and they&apos;re where almost everyone starts.
              </Prose>
            </div>
          </div>

          <div className="sos-step">
            <div className="sos-step__num">2</div>
            <div>
              <p className="sos-step__title">Second line: injections</p>
              <Prose size="base">
                Injections act directly on erectile tissue and may help when
                pills haven’t worked. Response varies.
              </Prose>
            </div>
          </div>

          <div className="sos-step">
            <div className="sos-step__num">3</div>
            <div>
              <p className="sos-step__title">Also second line: a vacuum device</p>
              <Prose size="base">
                A legitimate, drug-free option for men who&apos;d rather not inject,
                covered in <Link href="/learn/enhancement">the device map</Link>.
              </Prose>
            </div>
          </div>

          <div className="sos-step">
            <div className="sos-step__num">4</div>
            <div>
              <p className="sos-step__title">The definitive fix: an implant</p>
              <Prose size="base">
                When nothing else works or is wanted, a{" "}
                <Link href="/learn/enhancement">penile implant</Link>{" "}is the
                high-satisfaction end of the ladder.
              </Prose>
            </div>
          </div>
        </div>
      </section>

      <section style={{ marginTop: "48px" }}>
        <h2 className="sos-h2" style={{ marginBottom: "16px" }}>
          What the injection actually is
        </h2>
        <Prose size="base">
          Alprostadil is an FDA-approved injectable medicine for ED.
          Trimix combines alprostadil, papaverine and phentolamine. A
          licensed pharmacy compounds it for a prescription. Ask your
          urologist about <Link href="/learn/product-forms">the formulation</Link>,
          the pharmacy and what to expect from treatment.
        </Prose>
      </section>

      <section style={{ marginTop: "44px" }}>
        <h2 className="sos-h2" style={{ marginBottom: "16px" }}>
          What to check before the first dose
        </h2>
        <Prose size="base">
          The first injection belongs in the office. Your prescriber checks
          your response and sets the dose. The FDA label for alprostadil
          alone does not give a dose for compounded trimix. Concentrations
          vary, so the same syringe marking can deliver different amounts
          from different vials. Ask your pharmacist to check the label with
          you whenever the prescription changes.
        </Prose>
      </section>

      <section style={{ marginTop: "44px" }}>
        <h2 className="sos-h2">Get a written plan before going home</h2>
        <Prose size="base">
          Ask when to call, who answers after hours and whether you need
          to change your other ED medicines. If the erection lasts longer
          than your team expected, call them promptly. Never repeat a dose
          on your own. At four hours or with severe pain sooner, go straight
          to the ER without waiting for a reply.
        </Prose>
        <Prose size="base">
          Review <Link href="/support">emergency guidance</Link> and
          learn <Link href="/learn/priapism-clock">why time matters</Link>.
          Report pain, new lumps or curvature to your prescriber before
          another injection. If you’re just getting started, see what an{" "}
          <Link href="/learn/ed-workup">ED evaluation</Link> covers and
          what to ask at a <Link href="/learn/telemedicine-visit">telemedicine visit</Link>.
        </Prose>
      </section>

      <div className="sos-card sos-card--deep journal-sources">
        <p className="sos-kicker" style={{ marginBottom: "10px" }}>
          Sources &amp; important note
        </p>
        <p className="sos-note" style={{ marginBottom: "12px" }}>
          <a href="https://www.nhs.uk/conditions/priapism-painful-erections/">NHS guidance on priapism and sickle cell disease</a>,{" "}
          <a href="https://uroweb.org/guidelines/sexual-and-reproductive-health/chapter/priapism">EAU guidance on priapism</a>.{" "}
          Drawn from:{" "}
          <a href="https://www.ncbi.nlm.nih.gov/books/NBK542217/" target="_blank" rel="noopener noreferrer">StatPearls: Alprostadil</a>;{" "}
          <a href="https://pubmed.ncbi.nlm.nih.gov/37078428/" target="_blank" rel="noopener noreferrer">current status of intracavernosal injection therapy in ED</a>; the{" "}
          <a href="https://dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=a295fc1e-d82c-4f44-bc2d-a552bf594c98" target="_blank" rel="noopener noreferrer">CAVERJECT (alprostadil) FDA label</a>; patient dosing guidance from{" "}
          <a href="https://www.defymedical.com/blog/trimix-patient-info-sheet/" target="_blank" rel="noopener noreferrer">Defy Medical (Trimix patient info)</a> and{" "}
          <a href="https://www.olympiapharmacy.com/blog/trimix-injection-dosage-chart-explained/" target="_blank" rel="noopener noreferrer">Olympia Pharmacy</a>; and the{" "}
          <a href="https://www.auanet.org/guidelines-and-quality/guidelines/diagnosis-and-management-of-priapism-aua/smsna-guideline-(2022)" target="_blank" rel="noopener noreferrer">AUA/SMSNA Priapism Guideline (2022)</a>.
        </p>
        <p className="sos-note">
          Your prescriber sets and adjusts your dose. Ask for instructions specific to your prescription.
        </p>
      </div>

      <p className="sos-note" style={{ marginTop: "24px" }}>
        <strong>Safety correction</strong> · We removed example dose steps that could be mistaken for instructions for a different prescription.
      </p>

      <Faq slug="penile-injections" />
      <RelatedArticles slug="penile-injections" />
    </article>
  );
}
