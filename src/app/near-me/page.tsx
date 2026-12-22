import type { Metadata } from "next";
import { HubLead } from "@/components/StepHeader";
import Link from "next/link";
import { NearMeTool } from "@/components/nearme/NearMeTool";
import { JsonLd } from "@/components/JsonLd";
import { SITE } from "@/lib/site";
import { KINDS, KIND_LABELS, META, STATES } from "@/lib/nearme";
import { MetroList } from "@/components/nearme/MetroList";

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

      <noscript>
        <p>ZIP matching runs on your device with JavaScript. Without it, browse the metros below or open the <Link prefetch={false} href="/map">state and metro index</Link>.</p>
      </noscript>
      <div className="requires-scripting"><NearMeTool /></div>

      <section className="care-data">
        <div className="care-data__head">
          <h2 className="sos-h2">Map coverage</h2>
          <Link prefetch={false} href="/map/rankings">Metros ranked →</Link>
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
          residents, ever. <Link prefetch={false} href="/near-me/methodology">How the map is built</Link> ·{" "}
          <Link prefetch={false} href="/map">The map</Link>
        </p>
      </section>

      <section className="care-options" aria-label="Map and directory">
        <div className="sos-home__care">
          <Link prefetch={false} href="/map" className="sos-home__map">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="sos-home__map-img"
              src="/map/us-preview.svg"
              width={900}
              height={468}
              loading="lazy"
              decoding="async"
              alt="Map of the United States, hex by hex, shaded by the density of testosterone clinics, GLP-1 prescribers, licensed compounding pharmacies and strength gyms"
            />
            <span className="sos-home__map-cap">
              <span className="sos-kicker">The map · every US zip</span>
              <span className="sos-home__map-title">Where care is, and where it&apos;s thin</span>
              <span className="sos-note">
                Hex by hex: testosterone clinics, GLP-1 prescribers, licensed
                compounding pharmacies, strength gyms.
              </span>
            </span>
          </Link>
          <div className="sos-home__care-side">
            <Link prefetch={false} href="/directory" className="sos-home__tile">
              <span className="sos-kicker">Directory · licensed only</span>
              <h2 className="sos-home__tile-title">Find a provider</h2>
              <p className="sos-home__tile-body">
                Compare telemedicine providers and compounding pharmacies.
              </p>
              <p className="sos-home__tile-foot">See the directory →</p>
            </Link>
          </div>
        </div>
      </section>
      <MetroList />

      <p className="sos-note" style={{ marginTop: 36 }}>
        Education and wayfinding, not a referral. A clinic on this map has
        not been reviewed by us unless it also appears in the{" "}
        <Link prefetch={false} href="/directory">provider directory</Link>, where the trust criteria are published.
        Not for use in housing, lending, or insurance decisions.
      </p>
    </div>
  );
}
