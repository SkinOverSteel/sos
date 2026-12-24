import { PAGE_DATES } from "@/lib/page-dates";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { HubLead } from "@/components/StepHeader";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { LogTool } from "@/components/LogToolLazy";
import { SITE } from "@/lib/site";
import { ToolShell } from "@/components/ToolShell";
import { vaultEnabled } from "@/lib/vault/flags";

const URL = `${SITE.url}/log`;

export const metadata: Metadata = pageMetadata({
  title: "The Log: a private protocol tracker",
  description: "Track a supervised protocol in your browser, compare lab readings, review weekly check-ins and print a summary for your clinician.",
  path: "/log",
  ownCard: true,
});
  alternates: { canonical: "/log" },
  openGraph: {
    title: "The Log: a private protocol tracker",
    description:
      "Track one supervised ED or testosterone protocol from baseline through weekly check-ins to outcome, entirely in your browser, and print a summary for your clinician.",
    url: `${SITE.url}/log`,
    siteName: SITE.name,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "The Log: a private protocol tracker",
    description:
      "Track one supervised ED or testosterone protocol from baseline through weekly check-ins to outcome, entirely in your browser, and print a summary for your clinician.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  name: "The Log: a private protocol tracker",
  url: URL,
  description:
    "A browser-local n=1 tracker for a prescribed sexual-health protocol: baseline, intervention, weekly IIEF-5 item ratings, outcome, and a printable clinician summary.",
  audience: { "@type": "Patient" },
  author: { "@id": `${SITE.url}/#org` },
  publisher: { "@id": `${SITE.url}/#org` },
  isPartOf: { "@type": "WebSite", "@id": `${SITE.url}/#website` },
  inLanguage: "en-US",
  dateModified: PAGE_DATES["/log"],
};

const LOG_PHASES: { name: string; note: string }[] = [
  { name: "Baseline", note: "Your score and labs, before anything changes." },
  { name: "Intervention", note: "The protocol exactly as prescribed." },
  { name: "Weekly check-ins", note: "Two SHIM items and a line on side effects." },
  { name: "Outcome", note: "What changed, summarized for your clinician." },
];

export default function LogPage() {
  return (
    <ToolShell slug="log" chrome={false} className="sos-log-page">
      <JsonLd data={jsonLd} />

      <HubLead step="track" title={<>One protocol, <em>start to finish</em></>}>
        Record your baseline, treatment and weekly check-ins. Print a
        summary for your clinician.
      </HubLead>
      <aside className="sos-log-privacy" aria-label="Log privacy">
        <h2>Private to this browser</h2>
        <p>
          No account or automatic sync. Avoid shared devices and download a backup
          before clearing browser data. Your prescriber decides the dose.
        </p>
      </aside>

      {/* Flag off: no prop at all, so the page carries no trace of the Vault. */}
      <noscript>
        <h2>Paper log</h2>
        <p>Print this page to keep your own record. Browser storage requires JavaScript.</p>
        {["Baseline and date", "Prescribed treatment", "Weekly check-in and date", "Outcome and questions"].map(label =>
          <p key={label} className="py-6 border-b">{label}</p>)}
      </noscript>
      <div className="requires-scripting">{vaultEnabled() ? <LogTool vault /> : <LogTool />}</div>

      <section className="log-timeline" aria-labelledby="log-phases">
        <h2 id="log-phases">From baseline to outcome</h2>
        <ol className="sos-home__log-phases" aria-label="The Log's four phases">
          {LOG_PHASES.map((p, i) => (
            <li key={p.name}>
              <span className="sos-home__index">{String(i + 1).padStart(2, "0")}</span>
              <span className="sos-home__log-name">{p.name}</span>
              <span className="sos-home__log-note">{p.note}</span>
            </li>
          ))}
        </ol>
      </section>
      <section className="log-ratings">
        <h2 className="sos-h2">How to read your ratings</h2>
        <p className="sos-note" style={{ marginBottom: "12px" }}>
          The two weekly items are questions 1 and 2 of the IIEF-5 / SHIM (
          <a href="https://pubmed.ncbi.nlm.nih.gov/10637462/" target="_blank" rel="noopener noreferrer">
            Rosen RC, et al. 1999
          </a>
          ), scored on the instrument&apos;s own 1&ndash;5 anchors so a clinician can
          read them without a key. Baseline and outcome take the full score
          from <Link href="/tools/erectile-function-score">the self-check</Link>.
          Scores and sheets from the tools also collect in your{" "}
          <Link href="/prep-packet">Clinician Prep Packet</Link>.
        </p>
        <p className="sos-note">
          A log is one person&apos;s experience and carries the Anecdote grade.
          If something feels wrong
          during a protocol, <Link href="/support">get support now</Link>.
        </p>
      </section>
    </ToolShell>
  );
}
