import { PAGE_DATES } from "@/lib/page-dates";
import { SITE_CARD } from "@/lib/page-metadata";
import { SteelPanel } from "@/components/Surfaces";
import { EmergencyNotice } from "@/components/EmergencyNotice";
import type { Metadata } from "next";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { MorseSOS } from "@/components/MorseSOS";
import { JsonLd } from "@/components/JsonLd";
import { SITE } from "@/lib/site";

const emergencySummary = "Go to the emergency department now for an erection lasting 4 hours or longer or severe pain sooner. Sickle cell disease can require earlier care.";

export const metadata: Metadata = {
  title: "Get support now",
  description: emergencySummary,
  alternates: { canonical: "/support" },
  openGraph: {
    title: "Get support now",
    description: emergencySummary,
    url: `${SITE.url}/support`,
    siteName: SITE.name,
    images: [SITE_CARD],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Get support now",
    description: emergencySummary,
  },
};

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
  // The two sources the page links to under "Sources & important note".
  citation: [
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
            It can make things worse, especially with sickle cell disease.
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

        <Section title="What happens at the hospital">
          <p style={pStyle}>
            The team checks blood flow. In ischemic priapism, trapped blood
            loses oxygen and can damage erectile tissue. Clinicians may drain
            blood and give medicine to restore circulation while monitoring
            your pulse and blood pressure. Some people need surgery.
            Learn <a href="/learn/priapism-clock" style={link}>why time matters</a>.
          </p>
        </Section>

      <p className="sos-note" style={{ marginTop: "24px" }}>
        <strong>Safety correction</strong> · We removed a clinic-specific home treatment sequence. Individual instructions vary and must never delay emergency care.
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
            <a href="https://www.nhs.uk/conditions/priapism-painful-erections/">NHS guidance on priapism and sickle cell disease</a> and{" "}
            <a href="https://uroweb.org/guidelines/sexual-and-reproductive-health/chapter/priapism">EAU guidance on priapism</a>.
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
