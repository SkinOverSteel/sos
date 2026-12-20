import type { Metadata } from "next";
import { HubLead } from "@/components/StepHeader";
import Link from "next/link";
import { NearMeTool } from "@/components/nearme/NearMeTool";
import { JsonLd } from "@/components/JsonLd";
import { SignalRail } from "@/components/SignalRail";
import { SITE } from "@/lib/site";
import { KINDS, KIND_LABELS, META, STATES } from "@/lib/nearme";
import { metroRows } from "@/lib/metro-rows";

export const metadata: Metadata = {
  title: "Near me: TRT clinics, GLP-1 prescribers, compounding pharmacies, gyms",
  description:
    "Enter a US zip and see the nearest testosterone clinics, GLP-1 prescribers, licensed compounding pharmacies, and serious gyms, with distance and member-reported price ranges. Built from public registries; businesses only; every state.",
  alternates: { canonical: "/near-me" },
  openGraph: {
    title: "Near me: TRT clinics, GLP-1 prescribers, compounding pharmacies, gyms",
    description:
      "Enter a US zip and see the nearest testosterone clinics, GLP-1 prescribers, licensed compounding pharmacies, and serious gyms, with distance and member-reported price ranges. Built from public registries; businesses only; every state.",
    url: `${SITE.url}/near-me`,
    siteName: SITE.name,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Near me: TRT clinics, GLP-1 prescribers, compounding pharmacies, gyms",
    description:
      "Enter a US zip and see the nearest testosterone clinics, GLP-1 prescribers, licensed compounding pharmacies, and serious gyms, with distance and member-reported price ranges. Built from public registries; businesses only; every state.",
  },
};

const includesDC = STATES.some(({ state }) => state === "DC");

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Near me: metabolic infrastructure map",
  url: `${SITE.url}/near-me`,
  applicationCategory: "HealthApplication",
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description:
    "Zip-code lookup of the nearest testosterone therapy clinics, GLP-1 prescribers, compounding pharmacies, and strength gyms across the United States, with crowdsourced price ranges.",
  publisher: { "@id": `${SITE.url}/#org` },
};

export default function NearMePage() {
  return (
    <div className="sos-container sos-journal-care care-index">
      <JsonLd data={jsonLd} />
      <HubLead step="care" title={<>Find care <em>near you</em></>}>
        Search by US ZIP code for testosterone clinics, GLP-1 prescribers,
        licensed compounding pharmacies and strength gyms.
      </HubLead>

      <NearMeTool />

      <section className="care-data">
        <div className="care-data__head">
          <h2 className="sos-h2">Map coverage</h2>
          <Link href="/map/rankings">Metros ranked →</Link>
        </div>
        <p className="sos-kicker">{includesDC ? `${META.states - 1} states + DC` : `${META.states} states`} · {META.metros} metros at street scale · Updated {META.built}</p>
        <ul>
          {KINDS.map((k) => (
            <li key={k}>
              <strong>{META.counts[k].toLocaleString("en-US")}</strong>{" "}
              {KIND_LABELS[k]}{k === "gym" ? " (mapped metros only)" : ""}
            </li>
          ))}
        </ul>
        <p className="sos-note" style={{ marginTop: 14 }}>
          Businesses only, from the NPI registry, CMS Open Payments, the FDA 503B registry, state
          pharmacy boards, and OpenStreetMap. {META.geocoded.toLocaleString("en-US")} placed at street
          level by the Census geocoder; the rest sit at their zip centroid and say so. Nothing about
          residents, ever. <Link href="/near-me/methodology">How the map is built</Link> ·{" "}
          <Link href="/map">The map</Link>
        </p>
      </section>

      <section style={{ marginTop: 36 }}>
        <h2 className="sos-h2" style={{ marginBottom: 12 }}>Metros at street scale</h2>
        <p className="sos-note" style={{ display: "flex", flexWrap: "wrap", gap: "6px 14px" }}>
          {metroRows.map((m) => (
            <Link key={m.slug} href={`/map/${m.slug}`} prefetch={false}>{m.name} · MII {m.mii}</Link>
          ))}
        </p>
      </section>

      <p className="sos-note" style={{ marginTop: 36 }}>
        Education and wayfinding, not a referral. A clinic on this map has
        not been reviewed by us unless it also appears in the{" "}
        <Link href="/directory">provider directory</Link>, where the trust criteria are published.
        Not for use in housing, lending, or insurance decisions.
      </p>
      <SignalRail className="sos-rail--close" />
    </div>
  );
}
