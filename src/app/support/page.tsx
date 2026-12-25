import { PAGE_DATES } from "@/lib/page-dates";
import { pageMetadata } from "@/lib/page-metadata";
import { SteelPanel } from "@/components/Surfaces";
import { EmergencyNotice } from "@/components/EmergencyNotice";
import type { Metadata } from "next";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { MorseSOS } from "@/components/MorseSOS";
import { JsonLd } from "@/components/JsonLd";
import { SITE } from "@/lib/site";

const emergencySummary = "Go to the emergency department now for an erection lasting 4 hours or longer or severe pain sooner. Sickle cell disease can require earlier care.";

export const metadata: Metadata = pageMetadata({
  title: "Get support now",
  description: emergencySummary,
  path: "/support",
});

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  name: "Prolonged erection (priapism): emergency guidance",
  url: `${SITE.url}/support`,
  description: emergencySummary,
  speakable: {
    "@type": "SpeakableSpecification",
    cssSelector: ["#four-hour-emergency"],
  },
  about: { "@type": "MedicalCondition", name: "Priapism" },
  audience: { "@type": "Patient" },
  inLanguage: "en-US",
  dateModified: PAGE_DATES["/support"],
  isPartOf: { "@id": `${SITE.url}/#website` },
  // The sources the page links to under "Sources & important note".
  citation: [
    { "@type": "CreativeWork", name: "Defy Medical: Trimix Priapism Instructions (2022)", url: "https://www.defymedical.com/wp-content/uploads/2022/06/Trimix-Priapism-Instructions.pdf" },
    { "@type": "CreativeWork", name: "AUA/SMSNA Priapism Guideline (2022)", url: "https://pubmed.ncbi.nlm.nih.gov/35536142/" },
    { "@type": "CreativeWork", name: "NHS guidance on priapism and sickle cell disease", url: "https://www.nhs.uk/conditions/priapism-painful-erections/" },
    { "@type": "CreativeWork", name: "EAU guidance on priapism", url: "https://uroweb.org/guidelines/sexual-and-reproductive-health/chapter/priapism" },
  ],
  publisher: { "@id": `${SITE.url}/#org` },
};

const mono = "var(--sos-mono)";
const sans = "var(--sos-sans)";

export default function SupportPage() {
  return (
    <div className="w-full">
      <JsonLd data={jsonLd} />
      <div className="support-layout">
        <EmergencyNotice />
        <SteelPanel className="crisis">
          <h2 className="sos-h2">Call 911 if…</h2>
          <p>You have new chest pain, trouble breathing, or someone has collapsed or won’t wake up. In the US, <a href="tel:911">call 911</a> for immediate danger.</p>
        {/* Mental-health / crisis, permanent */}
        <Section title="If you're struggling beyond the physical">
          <p style={pStyle}>
            Sexual health and mental health are tied together, and reaching out
            is the strong move. In the U.S., the{" "}
            <strong style={strong}>988 Suicide &amp; Crisis Lifeline</strong>{" "}
            is free and confidential, 24/7. Call or text{" "}
            <a href="tel:988" style={link}>
              988
            </a>
            . Outside the U.S., contact your local emergency number or a crisis
            line in your country.
          </p>
        </Section>

        </SteelPanel>
        <div>
        {/* Header */}
        <p
          className="uppercase"
          style={{
            fontFamily: mono,
            fontSize: "12px",
            letterSpacing: "0.14em",
            color: "var(--sos-text-lo)",
            marginBottom: "14px",
          }}
        >
          Safety · Penile injection therapy (ICP / trimix)
        </p>
        <h1 className="sos-h1" style={{ marginBottom: "16px" }}>
          Prolonged erection (priapism)
        </h1>
        <EvidenceBadge grade="established" />

        <MorseSOS style={{ margin: "34px 0" }} />

        <Section title="Getting there">
          <p style={pStyle}>
            Don’t wait for the four-hour mark to set out. The NHS advises going
            once an erection has lasted more than 3 to 4 hours. Don’t drive
            yourself. Ask someone to take you or call an ambulance, and bring
            the medicines you use. Don’t put ice or cold water on your penis.
            It can make things worse, especially with sickle cell disease. [4]
          </p>
        </Section>

        <Section title="What to tell the emergency team">
          <p style={pStyle}>
            Say when the erection began, whether it hurts and what medicines
            you took or injected. If you woke up with it, say when you last
            knew it was absent. If it may already have lasted four hours,
            go now. Don’t start the clock again when you wake up.
          </p>
        </Section>

        <Section title="If you use penile injections">
          <p style={pStyle}>
            If the erection lasts longer than your prescriber expected, call
            the prescribing team right away and follow your written plan.
            Do not repeat the injection or borrow another clinic’s rescue
            instructions. If you need emergency care, go directly to the ER.
          </p>
          <p style={{ ...pStyle, marginTop: "16px" }}>
            Before your next injection, ask your team to review the dose,
            other ED medicines and who to call after hours.
          </p>
        </Section>

        <Section title="Before four hours: the rescue steps on patient sheets">
          <EvidenceBadge grade="emerging" />
          <p style={{ ...pStyle, marginTop: "14px" }}>
            These are for an erection after a prescribed penile injection.
            They’re printed here so you can recognize them and check your own
            paperwork. <strong style={strong}>Your prescriber’s sheet comes
            first.</strong> If it differs, follow it. If you don’t have one,
            call the prescribing team before you take anything.
          </p>
          <p style={{ ...pStyle, marginTop: "16px" }}>
            <strong style={strong}>Skip these steps and get care now</strong> if
            you have severe pain, sickle cell disease and a painful erection
            lasting more than an hour, or an erection that may already have
            lasted four hours. With heart disease, high blood pressure, a past
            stroke or an MAOI antidepressant, don’t take these medicines unless
            your prescriber has cleared them for you.
          </p>
          <ul style={ulStyle}>
            <li style={liStyle}>
              <strong style={strong}>Past 2 hours.</strong> Call your
              prescribing team. Walk or climb stairs. One clinic’s sheet lists
              one over-the-counter medicine, not both:{" "}
              <strong style={strong}>pseudoephedrine 30 mg</strong> by mouth, or{" "}
              <strong style={strong}>diphenhydramine 25 to 50 mg</strong> by
              mouth, which can make you drowsy. [1]
            </li>
            <li style={liStyle}>
              <strong style={strong}>Past 3 hours.</strong> Arrange your ride to
              the ER. Use a rescue medicine only if it was prescribed to you for
              this, in the amount on your label. Sheets differ.{" "}
              <strong style={strong}>Terbutaline</strong> by mouth is 5 mg in
              the European guideline. [2] The clinic’s sheet says 10 mg, then 5
              to 10 mg after 15 minutes if needed. [1]{" "}
              <strong style={strong}>Phenylephrine 0.1%</strong> is injected
              into the penis, 0.25 mL (250 mcg) every 3 to 5 minutes, with no
              more than 1 mL (1,000 mcg) in total within one hour. [1] The
              guideline sets the same 1 mg limit, advises monitoring pulse and
              blood pressure, and rules it out with poorly controlled high blood
              pressure. [2]
            </li>
            <li style={liStyle}>
              <strong style={strong}>At 4 hours, or with severe pain sooner.</strong>{" "}
              Be at the ER. Stop trying to treat it at home, and tell staff what
              you took, how much and when.
            </li>
          </ul>
          <p style={{ ...pStyle, marginTop: "16px" }}>
            Pills often don’t work. In trials of erections caused by injections,
            terbutaline worked in 30 to 60% of people. [2] Never let a step
            delay the ER.
          </p>
        </Section>

        <Section title="What happens at the hospital">
          <p style={pStyle}>
            The team checks blood flow. In ischemic priapism, trapped blood
            loses oxygen and can damage erectile tissue. Clinicians may drain
            blood and inject phenylephrine to restore circulation while
            monitoring your pulse and blood pressure. If that fails, a surgeon
            can open a drainage path, called a shunt. After more than 36 hours,
            recovery of erections is unlikely. [3] Go even if it’s late.
            Learn <a href="/learn/priapism-clock" style={link}>why time matters</a>.
          </p>
        </Section>

      <p className="sos-note" style={{ marginTop: "24px" }}>
        <strong>Update</strong> · We restored the rescue doses we removed on December 15, 2026, and rechecked them against their sources. We left out ice, which the NHS warns against, and added the lower guideline dose of terbutaline.
      </p>

        {/* Source + disclaimer */}
        <div
          style={{
            marginTop: "48px",
            padding: "22px 24px",
            background: "var(--sos-e1)",
            border: "1px solid var(--sos-line)",
            borderRadius: "var(--sos-radius)",
          }}
        >
          <p
            className="uppercase"
            style={{
              fontFamily: mono,
              fontSize: "11px",
              letterSpacing: "0.12em",
              color: "var(--sos-text-lo)",
              marginBottom: "10px",
            }}
          >
            Sources &amp; important note
          </p>
          <p
            style={{
              fontFamily: mono,
              fontSize: "13px",
              lineHeight: 1.7,
              color: "var(--sos-text-lo)",
            }}
          >
            [1] <a href="https://www.defymedical.com/wp-content/uploads/2022/06/Trimix-Priapism-Instructions.pdf">Defy Medical patient sheet, 2022</a>.{" "}
            [2] <a href="https://uroweb.org/guidelines/sexual-and-reproductive-health/chapter/priapism">EAU guidance on priapism</a>.{" "}
            [3] <a href="https://pubmed.ncbi.nlm.nih.gov/35536142/">AUA/SMSNA Priapism Guideline (2022)</a>.{" "}
            [4] <a href="https://www.nhs.uk/conditions/priapism-painful-erections/">NHS guidance on priapism and sickle cell disease</a>.
          </p>
        </div>
        </div>
      </div>
    </div>
  );
}

const pStyle: React.CSSProperties = {
  fontFamily: sans,
  fontSize: "18px",
  lineHeight: 1.65,
  color: "var(--sos-text-md)",
};
const ulStyle: React.CSSProperties = { listStyle: "none", padding: 0, margin: "18px 0 0", display: "grid", gap: "16px" };
const liStyle: React.CSSProperties = { ...pStyle, paddingLeft: "18px", borderLeft: "2px solid var(--sos-line)" };
const strong: React.CSSProperties = {
  color: "var(--sos-text-hi)",
  fontWeight: 600,
};
const link: React.CSSProperties = { color: "var(--sos-copper)", textDecoration: "underline", textDecorationColor: "var(--sos-copper-deep)", textUnderlineOffset: "0.16em" };

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section style={{ marginTop: "40px" }}>
      <h2 className="sos-h2" style={{ marginBottom: "16px" }}>
        {title}
      </h2>
      {children}
    </section>
  );
}
