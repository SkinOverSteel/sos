import { ToolIcon } from "@/components/ToolIcon";
import { SITE } from "@/lib/site";
import type { Metadata } from "next";
import { HubLead } from "@/components/StepHeader";
import Link from "next/link";
import { tools } from "@/lib/tools";
import { JsonLd } from "@/components/JsonLd";
import { toolsHubJsonLd } from "@/lib/jsonld";

export const metadata: Metadata = {
  title: "Tools",
  description:
    "Private men's-health instruments: the SHIM (IIEF-5) erectile-function score, a bioavailable testosterone calculator, a treatment cost estimator, and a printable appointment sheet. They run in your browser. Some results are saved there for visit prep.",
  alternates: { canonical: "/tools" },
  openGraph: {
    title: "Tools",
    description:
      "Private men's-health instruments: the SHIM (IIEF-5) erectile-function score, a bioavailable testosterone calculator, a treatment cost estimator, and a printable appointment sheet. They run in your browser. Some results are saved there for visit prep.",
    url: `${SITE.url}/tools`,
    siteName: SITE.name,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Tools",
    description:
      "Private men's-health instruments: the SHIM (IIEF-5) erectile-function score, a bioavailable testosterone calculator, a treatment cost estimator, and a printable appointment sheet. They run in your browser. Some results are saved there for visit prep.",
  },
};

export default function ToolsHub() {
  return (
    <div className="sos-container tools-index">
      <JsonLd data={toolsHubJsonLd()} />
      <HubLead step="measure" title={<>Tools for your <em>next visit</em></>}>
        These tools run in your browser. The SHIM score and testosterone
        calculator save results here so you can bring them to your appointment.
      </HubLead>

      <div className="tool-grid">
        {tools.map((t) => {
          const inner = (
            <>
              <div className="tool-grid__head">
                <ToolIcon slug={t.slug} className="instrument-mark" />
                <div>
                  <span className="sos-kicker">
                    {t.status === "live" ? t.kind : `${t.kind} · In development`}
                  </span>
                  <h2 className="sos-tool-name">{t.title}</h2>
                </div>
              </div>
              <p>{t.blurb}</p>
              {t.status === "live" && <span className="tool-row__arrow" aria-hidden="true">→</span>}
            </>
          );

          return t.status === "live" ? (
            <Link
              prefetch={false}
              key={t.slug}
              href={`/tools/${t.slug}`}
              className="tool-row"
            >
              {inner}
            </Link>
          ) : (
            <div
              key={t.slug}
              className="tool-row"
              style={{ opacity: 0.55 }}
              aria-disabled="true"
            >
              {inner}
            </div>
          );
        })}
      </div>
      <p className="sos-note" style={{ marginTop: "22px" }}>
        Need the numbers before a tool is any use?{" "}
        <Link prefetch={false} href="/labs" data-track="labs_entry" data-track-from="tools">
          The lab checklists
        </Link>{" "}
        list which blood tests belong to which conversation, and why.
      </p>
    </div>
  );
}
