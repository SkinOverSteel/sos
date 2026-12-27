import { ToolIcon } from "@/components/ToolIcon";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { HubLead } from "@/components/StepHeader";
import Link from "next/link";
import { tools } from "@/lib/tools";
import { JsonLd } from "@/components/JsonLd";
import { toolsHubJsonLd } from "@/lib/jsonld";

export const metadata: Metadata = pageMetadata({
  title: "Tools",
  description: "Use the SHIM self-check, free testosterone calculator, assay grader, treatment cost estimator and appointment sheet privately in your browser.",
  path: "/tools",
  ownCard: true,
});

export default function ToolsHub() {
  return (
    <div className="sos-container tools-index">
      <JsonLd data={toolsHubJsonLd()} />
      <HubLead step="measure" title={<>Tools for your <em>next visit</em></>}>
        These tools run in your browser. SHIM scores and free testosterone
        results save to the Prep Packet in this browser. Cost estimates and
        appointment sheets save only if you choose.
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
