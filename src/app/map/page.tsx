import { MetroDot, MetroScale, MetroScore } from "@/components/nearme/MetroScore";
import { StageMark } from "@/components/graphics/Signals";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { SITE } from "@/lib/site";
import { KINDS, KIND_SHORT, META, METROS, STATES, miiBand, miiOpacity } from "@/lib/nearme";
import { dataDownloadUrl, dataUrl } from "@/lib/nearme-data";
import { Prose } from "@/components/Prose";

// /near-me is the single interactive HexMap surface (zip lookup + national
// view). This page keeps the dataset index, rankings, and state/metro
// directory, and points its canonical at that render path.
export const metadata: Metadata = {
  title: "US metabolic infrastructure map",
  description:
    "The United States on a hex grid, each cell scored 0–100 by its density of testosterone clinics, GLP-1 prescribers, licensed compounding pharmacies, and strength gyms. Businesses only; public sources; published methodology. 20 metros at street scale, every state at county scale.",
  alternates: { canonical: "/near-me" },
  openGraph: {
    title: "US metabolic infrastructure map",
    description:
      "The United States on a hex grid, each cell scored 0–100 by its density of testosterone clinics, GLP-1 prescribers, licensed compounding pharmacies, and strength gyms. Businesses only; public sources; published methodology. 20 metros at street scale, every state at county scale.",
    url: `${SITE.url}/near-me`,
    siteName: SITE.name,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "US metabolic infrastructure map",
    description:
      "The United States on a hex grid, each cell scored 0–100 by its density of testosterone clinics, GLP-1 prescribers, licensed compounding pharmacies, and strength gyms. Businesses only; public sources; published methodology. 20 metros at street scale, every state at county scale.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Dataset",
  name: "Metabolic Infrastructure Index, United States",
  url: `${SITE.url}/map`,
  description:
    "H3 hexagon scores of men's-health and metabolic business density: TRT clinics, GLP-1 prescribers, 503A/503B compounding pharmacies, strength gyms. Business locations only, no person-level data. National (r4–r5), per state (r6–r7), and per metro (r7–r9) layers.",
  license: "https://creativecommons.org/licenses/by-nc/4.0/",
  creator: { "@id": `${SITE.url}/#org` },
  temporalCoverage: META.built,
  spatialCoverage: "United States",
  distribution: [4, 5].map((r) => ({
    "@type": "DataDownload",
    encodingFormat: "application/json",
    contentUrl: dataDownloadUrl(SITE.url, `us/hex-r${r}.json`),
  })),
};

export default function MapPage() {
  const topMetros = [...METROS].sort((a, b) => b.mii_us - a.mii_us);
  const topStates = [...STATES].sort((a, b) => b.total - a.total);
  return (
    <div className="sos-container sos-journal-care" style={{ maxWidth: 1040 }}>
      <JsonLd data={jsonLd} />
      <p className="sos-kicker" style={{ marginBottom: 14 }}>
        <StageMark stage="care" />Map · <b>Metabolic Infrastructure Index</b> · {META.region} · {META.built}
      </p>
      <h1 className="sos-h1" style={{ marginBottom: 18 }}>Where the infrastructure is</h1>
      <Prose style={{ marginBottom: 22, maxWidth: "64ch" }}>
        Every hex is scored 0–100 on the clinics, prescribers, pharmacies, and gyms inside it and
        next to it. Brighter cells are denser. The national view is county-scale; each state and
        each of the {META.metros} mapped metros has its own finer grid. It says where the businesses
        are. It says nothing about who lives there.
      </Prose>

      <Link prefetch={false} href="/near-me" className="sos-home__map" style={{ display: "block", marginBottom: 8 }}>
        {/* Static national preview (scripts/build-map-preview.mjs): interactive
            HexMap mounts only on /near-me so the care surface has one render path. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/map/us-preview.svg"
          width={900}
          height={468}
          loading="eager"
          decoding="async"
          alt="Map of the United States, hex by hex, shaded by the density of testosterone clinics, GLP-1 prescribers, licensed compounding pharmacies and strength gyms"
        />
      </Link>
      <p className="sos-note" style={{ marginBottom: 22 }}>
        <Link prefetch={false} href="/near-me">Open the interactive map and look up a zip →</Link>
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14, marginTop: 22 }}>
        <div className="sos-frame sos-frame--pad">
          <h2 className="sos-h2" style={{ marginBottom: 10 }}>Reading the index</h2>
          <ul className="sos-note" style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 4 }}>
            {[75, 50, 25, 5].map((v) => (
              <li key={v} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span aria-hidden="true" style={{ width: 16, height: 16, borderRadius: "var(--sos-radius)", background: "var(--map-cell, var(--sos-text-hi))", opacity: miiOpacity(v), border: "1px solid var(--sos-line)" }} />
                {v}+ · {miiBand(v)}
              </li>
            ))}
          </ul>
          <p className="sos-note" style={{ marginTop: 10 }}>
            Weights: {KINDS.map((k) => `${KIND_SHORT[k]} ${Math.round(META.weights[k] * 100)}%`).join(" · ")}. Outside the mapped metros the gym layer is absent and the other three are reweighted.
          </p>
        </div>
        <div className="sos-frame sos-frame--pad">
          <h2 className="sos-h2" style={{ marginBottom: 4 }}>Metros at street scale</h2>
          <MetroScale />
          <p className="sos-note" style={{ marginBottom: 10 }}>
            <Link prefetch={false} href="/map/rankings">Ranked by index →</Link>
          </p>
          <ol className="sos-note" style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 3 }}>
            {topMetros.map((m) => (
              <li key={m.slug}>
                <Link prefetch={false} href={`/map/${m.slug}`} style={{ color: "var(--sos-text-md)" }}>{m.name}</Link>{" "}
                <MetroDot /><MetroScore national={m.mii_us} />
              </li>
            ))}
          </ol>
        </div>
        <div className="sos-frame sos-frame--pad">
          <h2 className="sos-h2" style={{ marginBottom: 10 }}>States</h2>
          <p className="sos-note" style={{ display: "flex", flexWrap: "wrap", gap: "4px 10px" }}>
            {topStates.map((s) => (
              <Link prefetch={false} key={s.state} href={`/map/${s.slug}`} style={{ color: "var(--sos-text-md)", minWidth: 24, minHeight: 24 }}>{s.state}</Link>
            ))}
          </p>
        </div>
      </div>

      <p className="sos-note" style={{ marginTop: 28 }}>
        Data: the national, state, and metro hex layers are{" "}
        <a href={dataUrl("us/hex-r5.json")}>downloadable</a> as compact JSON (H3 index + scores
        per row; CC BY-NC 4.0, attribution to Skin Over Steel). Methodology, sources, and limits:{" "}
        <Link prefetch={false} href="/near-me/methodology">how the map is built</Link>. Not for use in housing,
        lending, or insurance decisions. <Link prefetch={false} href="/near-me">Look up a zip</Link>.
      </p>
    </div>
  );
}
