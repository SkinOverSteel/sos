import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import Link from "next/link";
import { liveTools } from "@/lib/tools";
import { JsonLd } from "@/components/JsonLd";
import { toolsHubJsonLd } from "@/lib/jsonld";

export const metadata: Metadata = pageMetadata({
  title: "Tools",
  description: "Use the SHIM self-check, free testosterone calculator, assay grader, treatment cost estimator and appointment sheet privately in your browser.",
  path: "/tools",
  ownCard: true,
});

// Keep the save action visible before someone enters personal information.
const guidance: Record<string, { task: string; saving: string }> = {
  shim: {
    task: "Answer five questions about the past six months in about two minutes.",
    saving: "Showing your score saves it to your Prep Packet.",
  },
  "free-testosterone": {
    task: "Estimate free and bioavailable testosterone from one blood draw.",
    saving: "Calculating with your own labs saves them and the estimates to your Prep Packet. Examples and research mode stay unsaved.",
  },
  "assay-grader": {
    task: "Check the test methods on a lab quote before you pay.",
    saving: "The grader saves nothing.",
  },
  "treatment-cost": {
    task: "Compare a year of medication, visits, lab work and supplies.",
    saving: "Choose Save to Prep Packet to keep a summary.",
  },
  "appointment-sheet": {
    task: "Bring a printed list of symptoms, medicines, results and questions to your visit.",
    saving: "Choose Save to Prep Packet to keep a copy.",
  },
};

export default function ToolsHub() {
  return (
    <div className="sos-container tools-index">
      <JsonLd data={toolsHubJsonLd()} />
      <h1 className="sos-h1">Tools</h1>
      <p className="tool-intro">Your entries stay in this browser. You can review or clear saved items in your{" "}
        <Link href="/prep-packet" prefetch={false}>Clinician Prep Packet</Link>.
      </p>
      <nav className="tool-paths" aria-label="Records, labs and care costs">
        <a href="/log">The Log →</a>
        <a href="/labs">Lab checklists →</a>
        <a href="/cost-of-care">The Cost of Care →</a>
      </nav>

      <nav className="tool-grid" aria-label="Choose a tool">
        {liveTools.map(({ slug, kind, title }) => (
          <Link key={slug} prefetch={false} href={`/tools/${slug}`} className="tool-row"
            aria-labelledby={`tool-${slug}`} aria-describedby={`about-${slug}`}>
            <div className="tool-grid__head">
              <div>
                <span className="sos-kicker">{kind}</span>
                <h2 className="sos-tool-name" id={`tool-${slug}`}>{title}</h2>
              </div>
            </div>
            <p id={`about-${slug}`}>
              {guidance[slug].task}
              <small>{guidance[slug].saving}</small>
            </p>
            <span className="tool-row__arrow" aria-hidden="true">→</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
