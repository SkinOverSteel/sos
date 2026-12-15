import { EditorialFrame } from "@/components/EditorialFrame";
import { SITE } from "@/lib/site";
import Link from "next/link";
import type { Metadata } from "next";
import { StepHeader } from "@/components/StepHeader";
import {
  AFFILIATE_NETWORK_LABELS,
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  TRUST_CRITERIA,
  DIRECTORY_LIVE,
  type Provider,
  type ProviderCategory,
  hasReferralListings,
  providerLink,
  rankedByCategory,
  trustScore,
} from "@/lib/providers";
import { JsonLd } from "@/components/JsonLd";
import { directoryHubJsonLd } from "@/lib/jsonld";
import { SignalRail } from "@/components/SignalRail";
import { Prose } from "@/components/Prose";

// Indexed only once live; kept out of nav + sitemap while in draft.
export const metadata: Metadata = {
  title: "Find a provider",
  description:
    "A transparent directory of licensed labs, telemedicine, and compounding pharmacies, ranked only on trust criteria, never on who pays.",
  robots: { index: DIRECTORY_LIVE, follow: DIRECTORY_LIVE },
  alternates: { canonical: "/directory" },
  openGraph: {
    title: "Find a provider",
    description:
      "A transparent directory of licensed labs, telemedicine, and compounding pharmacies, ranked only on trust criteria, never on who pays.",
    url: `${SITE.url}/directory`,
    siteName: SITE.name,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Find a provider",
    description:
      "A transparent directory of licensed labs, telemedicine, and compounding pharmacies, ranked only on trust criteria, never on who pays.",
  },
};

export default function DirectoryPage() {
  return (
    <div className="sos-container">
      <JsonLd data={directoryHubJsonLd()} />
      <StepHeader as="h1" step="care" title={<>Find a <em>provider</em></>} className="sos-page-head" more={{ href: "/near-me", label: "Who treats this near you →" }}>
        Licensed labs, telemedicine, and compounding pharmacies, ranked only on
        published trust criteria. Never on who pays.
      </StepHeader>

      {!DIRECTORY_LIVE && (
        <div
          role="note"
          className="sos-card"
          style={{
            borderLeft: "3px solid var(--sos-copper)",
            marginBottom: "32px",
          }}
        >
          <p className="sos-kicker" style={{ marginBottom: "8px" }}>
            Draft · owner preview
          </p>
          <p className="sos-note">
            Proposed licensed providers, researched from public information and
            staged for review: <strong style={{ color: "var(--sos-text-hi)" }}>not public and not yet endorsed</strong>.
            All are editorial (no paid relationship). Trust scores are drafted
            from public info and pending verification before anything goes live.
          </p>
        </div>
      )}

      {hasReferralListings() && (
        <div
          role="note"
          className="sos-card"
          style={{ borderLeft: "3px solid var(--sos-copper)", marginBottom: "32px" }}
        >
          <p className="sos-kicker" style={{ marginBottom: "8px" }}>
            Disclosure
          </p>
          <p className="sos-note">
            Some links below are referral links: if you use one, we may earn a
            fee at no extra cost to you. Those listings are marked. The fee is
            paid on a click or a purchase, never on a rank. Every provider on
            this page is ordered by the published trust criteria alone, and
            removing every referral relationship tomorrow would not change a
            single position.
          </p>
        </div>
      )}

      <Prose style={{ marginBottom: "24px" }}>
        Every provider here clears two hard gates and is then ranked only on the
        trust criteria below. A paid or referral relationship{" "}
        <strong>never</strong>{" "}changes a rank or a score. It only adds a
        disclosure at the link. The ranking is worth trusting only because it
        can&apos;t be bought.
      </Prose>

      <div className="sos-card sos-card--deep" style={{ marginBottom: "44px" }}>
        <h2 className="sos-h2" style={{ marginBottom: "12px" }}>
          Required to be listed
        </h2>
        <ul className="sos-prose" style={listStyle}>
          <li>Licensed or accredited in every jurisdiction it serves</li>
          <li>
            A legitimate channel: prescription-based care (telemedicine,
            pharmacy) or an accredited lab
          </li>
        </ul>
        <h2 className="sos-h2" style={{ margin: "22px 0 12px" }}>
          Scored, and the only thing that sets the rank
        </h2>
        <ul className="sos-prose" style={listStyle}>
          {TRUST_CRITERIA.map((c) => (
            <li key={c.key}>
              {c.label}{" "}
              <span style={{ fontFamily: "var(--sos-mono)", color: "var(--sos-text-lo)", fontSize: "13px" }}>
                (weight {c.weight})
              </span>
            </li>
          ))}
        </ul>
      </div>

      {CATEGORY_ORDER.map((cat) => {
        const list = rankedByCategory(cat);
        if (list.length === 0) return null;
        return (
          <section key={cat} id={cat} style={{ marginBottom: "40px", scrollMarginTop: "24px" }}>
            <EditorialFrame frame={cat === "lab" ? "hands" : cat === "pharmacy" ? "linen" : "neck"} />
            <h2 className="sos-h2" style={{ marginBottom: "8px" }}>
              {CATEGORY_LABELS[cat]}
            </h2>
            <p className="sos-note" style={{ marginBottom: "16px", maxWidth: "64ch" }}>
              {CATEGORY_INTROS[cat]}
            </p>
            <ol className="sos-entries" aria-label={`${CATEGORY_LABELS[cat]}, ranked by trust score`}>
              {list.map((p, i) => (
                <ProviderCard key={p.slug} provider={p} rank={i + 1} />
              ))}
            </ol>
          </section>
        );
      })}

      <p className="sos-note" style={{ marginTop: "40px" }}>
        Skin Over Steel is not a pharmacy and sells nothing. Where a listing
        is a paid or referral relationship, it is disclosed at the link. A paid
        relationship never changes an evidence grade or a ranking.
      </p>
      <SignalRail className="sos-rail--close" />
    </div>
  );
}

/** One line under each category heading: what the category is for. */
const CATEGORY_INTROS: Record<ProviderCategory, React.ReactNode> = {
  lab: (
    <>
      Androgen and metabolic panels you order online and have drawn at an
      accredited lab. Useful for a baseline before an appointment and for
      monitoring between them; the results still belong in front of a
      clinician. <Link href="/learn/read-your-labs">Read your labs</Link>{" "}
      explains each marker, and{" "}
      <Link href="/labs" data-track="labs_entry" data-track-from="directory">the lab checklists</Link> list what belongs on a
      panel.
    </>
  ),
  telemedicine: (
    <>
      Prescription-based care from licensed clinicians, by video. Coverage
      varies by state, so check yours before you book.
    </>
  ),
  pharmacy: (
    <>
      Licensed pharmacies for filling a prescription your clinician writes.{" "}
      <Link href="/learn/product-forms">What you&apos;re actually buying</Link>{" "}
      shows how to tell a pharmacy product from a gray-market one.
    </>
  ),
};

const listStyle: React.CSSProperties = {
  listStyle: "none",
  display: "flex",
  flexDirection: "column",
  gap: "8px",
  fontSize: "16px",
};

function ProviderCard({ provider: p, rank }: { provider: Provider; rank: number }) {
  const score = trustScore(p);
  const link = providerLink(p);
  return (
    <li className="sos-entry">
      <span className="sos-entry__rank" aria-hidden="true">{String(rank).padStart(2, "0")}</span>
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: "12px",
          flexWrap: "wrap",
          marginBottom: "8px",
        }}
      >
        <span className="sos-entry__name">{p.name}</span>
        <span className="sos-entry__score" title="Trust score, from criteria only">
          Trust {score}
        </span>
      </div>

      <Prose size="sm" style={{ marginBottom: "10px" }}>
        {p.blurb}
      </Prose>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 14px", marginBottom: "12px" }}>
        {TRUST_CRITERIA.map((c) => {
          const met = !!p.criteria[c.key];
          return (
            <span
              key={c.key}
              style={{
                fontFamily: "var(--sos-mono)",
                fontSize: "12px",
                color: met ? "var(--sos-grade-established)" : "var(--sos-text-lo)",
              }}
            >
              {met ? "✓" : "–"} {c.label}
            </span>
          );
        })}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          flexWrap: "wrap",
        }}
      >
        <span style={{ fontFamily: "var(--sos-mono)", fontSize: "12px", color: "var(--sos-text-lo)" }}>
          {p.jurisdictions}
          {link.isReferral ? " · referral link" : " · editorial listing"}
        </span>
        <a
          href={link.href}
          target="_blank"
          rel={link.rel}
          data-track={link.isReferral ? "partner_link_clicked" : "directory_outbound"}
          data-track-provider={p.slug}
          data-track-category={p.category}
          data-track-referral={link.isReferral ? "yes" : "no"}
          style={{ fontFamily: "var(--sos-mono)", fontSize: "12px", color: "var(--sos-copper-hot)" }}
        >
          {link.isReferral ? "Visit partner →" : "Visit →"}
        </a>
      </div>

      <div
        style={{
          marginTop: "10px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "8px",
          fontSize: "12px",
          color: "var(--sos-text-lo)",
        }}
      >
        <span>
          <strong>Trust criteria:</strong> Licensed &amp; vetted · Paid
          placements never alter rank
        </span>
        <Link
          href="/tools/treatment-cost?scenario=ed-cash-vs-subscription"
          style={{ textDecoration: "underline", color: "var(--sos-text-md)" }}
        >
          Compare cash vs. subscription cost →
        </Link>
      </div>

      {link.isReferral && (
        <p className="sos-disclose" style={{ marginTop: "10px" }}>
          Referral link
          {p.affiliateNetwork
            ? ` (${AFFILIATE_NETWORK_LABELS[p.affiliateNetwork]})`
            : ""}
          : we may earn a fee if you use it, at no extra cost to you. It did not
          affect this listing&apos;s score or position.
        </p>
      )}

      {!DIRECTORY_LIVE && p.sourceNote && (
        <p
          className="sos-note"
          style={{
            marginTop: "12px",
            paddingTop: "10px",
            borderTop: "1px solid var(--sos-line-soft)",
            fontSize: "12px",
          }}
        >
          <span style={{ color: "var(--sos-copper-hot)" }}>Basis:</span> {p.sourceNote}
        </p>
      )}
    </li>
  );
}
