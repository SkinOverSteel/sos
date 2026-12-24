import { PAGE_DATES } from "@/lib/page-dates";
import type { Metadata } from "next";
import { ToolShell } from "@/components/ToolShell";
import Link from "next/link";
import { AppointmentSheet } from "@/components/AppointmentSheet";
import { JsonLd } from "@/components/JsonLd";
import { MorseSOS } from "@/components/MorseSOS";
import { SITE } from "@/lib/site";
import { Prose } from "@/components/Prose";

const URL = `${SITE.url}/tools/appointment-sheet`;
const TITLE = "Appointment sheet: what to bring to a urology or men's-health visit";
const DESCRIPTION =
  "Put what changed, your SHIM score, everything you take, the labs you have and your questions on one printed page before an erectile-function or testosterone appointment. Private: nothing is saved or sent.";

export const metadata: Metadata = {
  title: "Urology appointment preparation sheet",
  description: "Prepare a printable sheet with symptoms, medications and questions for a urology visit. Your entries stay in your browser.",
  alternates: { canonical: "/tools/appointment-sheet" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    siteName: SITE.name,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  name: TITLE,
  url: URL,
  description: DESCRIPTION,
  audience: { "@type": "Patient" },
  author: { "@id": `${SITE.url}/#org` },
  publisher: { "@id": `${SITE.url}/#org` },
  isPartOf: { "@type": "WebSite", "@id": `${SITE.url}/#website` },
  inLanguage: "en-US",
  dateModified: PAGE_DATES["/tools/appointment-sheet"],
};

const breadcrumbLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
    { "@type": "ListItem", position: 2, name: "Tools", item: `${SITE.url}/tools` },
    { "@type": "ListItem", position: 3, name: "Appointment sheet" },
  ],
};

export default function AppointmentSheetPage() {
  return (
    <ToolShell
      slug="appointment-sheet"
      kind="Worksheet"
      title="The appointment sheet"
      crumb="Appointment sheet"
    >
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumbLd} />

      <Prose style={{ maxWidth: "60ch", marginBottom: "14px" }}>
        The visit is short, and the most useful part of it is what you tell
        the clinician. Write it down the night before: what changed, what you
        take, what results you have, and what you want answered. Then print
        one page and hand it over.
      </Prose>
      <p className="sos-note" style={{ maxWidth: "62ch" }}>
        Nothing you type here is sent, and nothing is saved unless you choose
        “Save to Prep Packet”, which keeps it in this browser only. Otherwise it
        stays in this tab until you print it or close it. The reasoning behind each section is in{" "}
        <Link prefetch={false} href="/learn/urologist-visit">the urologist visit, on your terms</Link>.
      </p>

      <MorseSOS style={{ margin: "28px 0 34px" }} />

      <AppointmentSheet />

      <div className="sos-card sos-card--deep" style={{ marginTop: "44px" }}>
        <p className="sos-kicker" style={{ marginBottom: "10px" }}>
          Important note
        </p>
        <p className="sos-note">
          The sheet records your own
          history and questions; it does not suggest a test, a treatment or a
          dose. If something is wrong right now,{" "}
          <Link href="/support">get support now</Link>.
        </p>
      </div>
    </ToolShell>
  );
}
