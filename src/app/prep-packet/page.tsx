import { SITE_CARD } from "@/lib/page-metadata";
import type { Metadata } from "next";
import { PrepPacketView } from "@/components/PrepPacketView";
import { SITE } from "@/lib/site";
import { Prose } from "@/components/Prose";

export const metadata: Metadata = {
  title: "Clinician Prep Packet for your visit",
  description: "Gather your SHIM score, testosterone estimates, medications and questions in a private, printable summary for your next appointment.",
  alternates: { canonical: `${SITE.url}/prep-packet` },
  openGraph: {
    title: "Clinician Prep Packet | Patient Visit Summary",
    description:
      "Combine your SHIM score, calculated Free/Bioavailable Testosterone, medications, and clinician questions into a private, printable 1-page summary.",
    url: `${SITE.url}/prep-packet`,
    siteName: SITE.name,
    images: [SITE_CARD],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Clinician Prep Packet | Patient Visit Summary",
    description:
      "Combine your SHIM score, calculated Free/Bioavailable Testosterone, medications, and clinician questions into a private, printable 1-page summary.",
  },
};

export default function PrepPacketPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <header className="no-print mb-8">
        <p className="sos-kicker">Clinician Prep Packet</p>
        <h1 className="sos-h1 mt-2">
          Patient Visit Summary
        </h1>
        <Prose className="mt-3">
          Your browser-private tools combined into one printable, 1-page
          clinical summary. Nothing is uploaded or stored on any server.
        </Prose>
      </header>

      <noscript>
        <h2>Patient visit summary</h2>
        <p>Print this sheet and fill it in by hand. Importing your saved tool results requires JavaScript.</p>
        {["Main question", "Symptoms and timeline", "Medicines and supplements", "Lab values, units and dates", "Questions for your clinician"].map(label =>
          <p className="py-8 border-b" key={label}>{label}</p>)}
      </noscript>
      <div className="requires-scripting"><PrepPacketView /></div>
    </div>
  );
}
