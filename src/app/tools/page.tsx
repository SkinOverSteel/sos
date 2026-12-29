import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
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
      <h1 className="sos-h1">Tools</h1>
      <p>Tools run entirely in your browser. No tracking cookies or third-party analytics.</p>
      <p>SHIM scores and free testosterone results save to your <Link href="/prep-packet" prefetch={false}>Clinician Prep Packet</Link> on this device.
        Cost estimates and appointment sheets save only when you choose.</p>
      <nav className="tool-paths" aria-label="Records and labs">
        <a href="/log">The Log →</a>
        <a href="/labs">Lab checklists →</a>
      </nav>

      <div className="tool-grid">
        {tools.map((t) => {
          const inner = (
            <>
              <div className="tool-grid__head">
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

    </div>
  );
}
