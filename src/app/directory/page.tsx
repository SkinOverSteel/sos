import { CostOfCareLink } from "@/components/CostOfCareLink";
import { VisitPrepLinks } from "@/components/VisitPrepLinks";
import { pageMetadata } from "@/lib/page-metadata";
import { CompareBox, CompareSelection } from "./Selection";
import { EditorialFrame } from "@/components/EditorialFrame";
import Link from "next/link";
import type { Metadata } from "next";
import { StepHeader } from "@/components/StepHeader";
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  TRUST_CRITERIA,
  DIRECTORY_LIVE,
  type Provider,
  type ProviderCategory,
  providerLink,
  rankedByCategory,
  STRONG_POINTS,
  TOTAL_POINTS,
  hasReferralListings,
  placeIn,
  trustPoints,
  providerGrade,
} from "@/lib/providers";
import { JsonLd } from "@/components/JsonLd";
import { directoryHubJsonLd } from "@/lib/jsonld";
import { Prose } from "@/components/Prose";
import { PanelDisclosure } from "@/components/PanelDisclosure";
import { ProviderRecord } from "./ProviderRecord";
import { formatDate } from "@/lib/log";

// Indexed only once live; kept out of nav + sitemap while in draft.
export const metadata: Metadata = {
  ...pageMetadata({
    title: "Compare telehealth and pharmacy providers",
    description: "Compare telemedicine providers and pharmacies by published criteria, see regulator records and check who pays us before you choose.",
    path: "/directory",
    shareTitle: "Compare providers",
  }),
  robots: { index: DIRECTORY_LIVE, follow: DIRECTORY_LIVE },
};

export default function DirectoryPage() {
  return (
    <div className="sos-container care-directory">
      <JsonLd data={directoryHubJsonLd()} />
      <StepHeader as="h1" step="care" title={<>Compare <em>providers</em></>} className="sos-page-head" more={{ href: "/near-me", label: "Find care near you →" }}>
        Compare telemedicine providers and pharmacies by licensing, pricing, privacy and access.
      </StepHeader>
      <p className="sos-note">Considering a membership? <a href="/healthcare-navigation">The Healthcare Navigation Playbook</a> has questions for your primary care office, plan and clinic.</p>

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


      <nav className="directory-jumps" aria-label="Provider categories">
        {CATEGORY_ORDER.filter(cat => rankedByCategory(cat).length > 0).map(cat => (
          <a key={cat} href={"#" + cat}>{CATEGORY_LABELS[cat]}</a>
        ))}
        <a href="#ranking">How we rank and who pays us</a>
      </nav>
      <div className="directory-terms" id="ranking">
        <h2 className="sos-h2" style={{ marginBottom: "12px" }}>
          Required to be listed
        </h2>
        <ul className="sos-prose" style={listStyle}>
          <li>Licensed or accredited in every jurisdiction it serves</li>
          <li>
            Prescription-based care through a licensed clinician or pharmacy
          </li>
        </ul>
        <h2 className="sos-h2" style={{ margin: "22px 0 12px" }}>
          How we rank providers
        </h2>
        <p className="sos-note" style={{ marginBottom: "16px" }}>
          Each criterion met earns its points, {TOTAL_POINTS} in all. A · Strong
          takes {STRONG_POINTS} or more. B · Moderate is anything below. We rank
          by points within each category. Tied providers share a place and
          appear alphabetically. The grade covers these criteria only. It does
          not measure treatment results or regulator actions, which we show
          beside the listing.
        </p>
        <ul className="criteria-weights">
          {TRUST_CRITERIA.map((c) => (
            <li key={c.key}>
              <span>{c.label}</span>
              <span style={{ fontFamily: "var(--sos-mono)", color: "var(--sos-text-lo)", fontSize: "13px" }}>
                ({c.weight} {c.weight === 1 ? "point" : "points"})
              </span>
            </li>
          ))}
        </ul>
        <h2 className="sos-h2 directory-funding">
          Who pays us
        </h2>
        <p className="sos-note">
          {hasReferralListings()
            ? "Some links here pay us a fee. Each one is marked “referral link.” "
            : "No provider here pays us, and every link goes straight to the provider. "}
          A fee never changes a grade or a rank.{" "}
          <Link prefetch={false} href="/disclosure">How we’re funded</Link>
        </p>
      </div>

      <Prose style={{ marginBottom: "12px" }}>
        This list covers care by video and prescriptions by mail. For an office
        you can visit, <Link prefetch={false} href="/near-me">search Near me</Link>. It lists
        businesses from public registries that we have not reviewed.
      </Prose>
      <Prose style={{ marginBottom: "32px" }}>
        Shopping for blood work? <a href="https://hormonepanel.com">hormonepanel.com</a> compares
        markers, collection method and listed price, fees included. <PanelDisclosure />
      </Prose>

      <p className="sos-note my-5">
        ✓ Met · – Not published · ✗ Not met. “Link checked” is the day we last opened the
        provider’s site. It is not a review of the criteria, so confirm licensing, price and
        cancellation terms before you book.
      </p>
      <p className="sos-note">Select up to three providers to compare criteria and enter written quotes. The comparison link includes the provider names.</p>
      <CompareSelection>
      {CATEGORY_ORDER.map((cat) => {
        const list = rankedByCategory(cat);
        if (list.length === 0) return null;
        return (
          <section key={cat} id={cat} className="directory-category">
            <EditorialFrame frame={cat === "pharmacy" ? "linen" : "neck"} />
            <h2 className="sos-h2" style={{ marginBottom: "8px" }}>
              {CATEGORY_LABELS[cat]}
            </h2>
            <p className="sos-note" style={{ marginBottom: "16px", maxWidth: "64ch" }}>
              {CATEGORY_INTROS[cat]}
            </p>
            <ol className="sos-entries" aria-label={`${CATEGORY_LABELS[cat]}, ranked by weighted criteria`}>
              {list.map((p) => (
                <ProviderCard key={p.slug} provider={p} {...placeIn(list, p)} />
              ))}
            </ol>
          </section>
        );
      })}
      </CompareSelection>
      <p className="sos-note no-print">Comparing lab, prescription or membership prices? See <CostOfCareLink stage="prices" />.</p>
      <VisitPrepLinks />

    </div>
  );
}

/** One line under each category heading: what the category is for. */
const CATEGORY_INTROS: Record<ProviderCategory, React.ReactNode> = {
  telemedicine: (
    <>
      Prescription-based care from licensed clinicians, by video. Coverage
      varies by state, so check yours before you book.
    </>
  ),
  pharmacy: (
    <>
      Licensed pharmacies for filling a prescription your clinician writes.{" "}
      <Link href="/learn/product-forms">What you’re actually buying</Link>{" "}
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

function ProviderCard({ provider: p, place, tied }: { provider: Provider; place: number; tied: boolean }) {
  const link = providerLink(p);
  return (
    <li className="sos-entry" id={p.slug}>
      <span className="sos-entry__rank" aria-hidden="true">{String(place).padStart(2, "0")}</span>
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
        <CompareBox slug={p.slug} name={p.name} />
        <span className="sos-entry__score" title="Provider grade">
          {providerGrade(p)} · {trustPoints(p)} of {TOTAL_POINTS}{tied ? " · tied" : ""}
        </span>
      </div>

      <Prose size="sm" style={{ marginBottom: "10px" }}>
        {p.blurb}
      </Prose>

      <ProviderRecord record={p.record} />

      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 14px", marginBottom: "12px" }}>
        {TRUST_CRITERIA.map((c) => {
          const met = !!p.criteria[c.key];
          return (
            <span
              key={c.key}
              style={{
                fontFamily: "var(--sos-mono)",
                fontSize: "12px",
                color: met ? "var(--sos-copper)" : "var(--sos-text-lo)",
              }}
            >
              {met ? "✓" : p.unmet?.includes(c.key) ? "✗" : "–"} {c.label}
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
          {link.isReferral ? " · referral link" : " · no payment to us"}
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
        {p.reading && <Link
          href={"/learn/"+p.reading[0]}
          style={{ textDecoration: "underline", color: "var(--sos-text-md)" }}
        >
          {p.reading[1]} →
        </Link>}
        {p.linkChecked && <span>Link checked <time dateTime={p.linkChecked}>{formatDate(p.linkChecked)}</time></span>}
      </div>


      <details className="listing-correction sos-note">
        <summary>Report a listing error</summary>
        <p>GitHub issues are public. Include a source for the correction and leave out personal and medical details.</p>
        <a href={"https://github.com/SkinOverSteel/sos/issues/new?" + new URLSearchParams({
          title: "Directory correction for " + p.name,
          body: "Listing on https://skinoversteel.com/directory — " + p.name + "\n\nCorrection and public source\n",
        })}>Open public issue form →</a>
      </details>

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
