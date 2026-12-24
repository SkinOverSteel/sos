/**
 * Referral directory data model + trust-scoring.
 *
 * Two hard GATES must both be true for
 * a provider to appear at all; everything else is scored, shown, and sortable.
 *
 * DIRECTORY_LIVE gates publication: while false, the page is noindex, kept out
 * of nav + sitemap, and shows a DRAFT banner. Flip to true only after the owner
 * has reviewed and approved the listings and verified the trust criteria.
 */

export const DIRECTORY_LIVE = true;

export type ProviderCategory = "pharmacy" | "telemedicine";

export const CATEGORY_LABELS: Record<ProviderCategory, string> = {
  pharmacy: "Pharmacy",
  telemedicine: "Telemedicine",
};

export const CATEGORY_ORDER: ProviderCategory[] = [
  "telemedicine",
  "pharmacy",
];

/** Scored trust criteria: the only inputs to a provider's rank. */
export type TrustCriterion = { key: string; label: string; weight: number };

export const TRUST_CRITERIA: TrustCriterion[] = [
  { key: "thirdPartyVerified", label: "Third-party verified / accredited", weight: 3 },
  { key: "credentialVerified", label: "Licensed, credentialed clinicians verified", weight: 3 },
  { key: "priceTransparent", label: "Publishes pricing up front", weight: 2 },
  { key: "privacyRespecting", label: "Strong data privacy", weight: 2 },
  { key: "noDarkPatterns", label: "No lock-in; easy to cancel", weight: 2 },
  { key: "fastAccess", label: "Fast, clear turnaround", weight: 1 },
];

/**
 * How a referral relationship is administered: through an affiliate network,
 * or directly with the provider's own program. Labels read as the parenthetical
 * inside the disclosure line, so they are written to complete that sentence.
 */
export type AffiliateNetwork = "impact" | "direct";

export const AFFILIATE_NETWORK_LABELS: Record<AffiliateNetwork, string> = {
  impact: "via impact.com",
  direct: "direct with the provider",
};

export type RegulatorAction = { date: string; body: string; text: string; url: string };

export type Provider = {
  slug: string;
  name: string;
  category: ProviderCategory;
  /** Day the listing's link was last opened. Says nothing about the criteria. */
  linkChecked?: string;
  /** Regulator actions a reader should see, newest first. Primary sources only. */
  record?: RegulatorAction[];
  reading?: [string, string];
  unmet?: string[];
  url: string; // canonical listing URL (never a tracking link)
  blurb: string;
  jurisdictions: string;
  /** GATES: both must be true to be listed. */
  licensed: boolean;
  legitimateChannel: boolean; // Rx-based (pharmacy/telemed)
  /** Scored criteria met (keys from TRUST_CRITERIA). */
  criteria: Record<string, boolean>;
  affiliate: boolean; // paid/referral relationship → disclose at the link
  /** Network the referral runs through; owner-facing + disclosure copy. */
  affiliateNetwork?: AffiliateNetwork;
  /**
   * Tracking URL from the network. Optional on purpose: a provider can be
   * approved for a program before the link exists, and until it is filled in
   * the card falls back to `url` and renders as an editorial listing.
   */
  affiliateUrl?: string;
  /** Owner-facing basis for the draft; shown only in DRAFT preview mode. */
  sourceNote?: string;
};

export function passesGates(p: Provider): boolean {
  return p.licensed && p.legitimateChannel;
}

/**
 * Resolve the outbound link for a card.
 *
 * `isReferral` is what drives BOTH the FTC disclosure and rel="sponsored", so
 * the two can never drift apart: a link is only ever disclosed as paid when a
 * tracking URL is actually in use, and a tracking URL can never ship without
 * its disclosure. Tracking links are used as-is (no self-redirect) so network
 * attribution isn't broken.
 */
export function providerLink(p: Provider): {
  href: string;
  isReferral: boolean;
  rel: string;
} {
  const tracking = p.affiliate ? p.affiliateUrl?.trim() : undefined;
  const isReferral = !!tracking;
  return {
    href: tracking || p.url,
    isReferral,
    rel: isReferral
      ? "sponsored nofollow noopener noreferrer"
      : "noopener noreferrer",
  };
}

/** True when any listed provider currently links out through a referral. */
export function hasReferralListings(): boolean {
  return providers.some((p) => passesGates(p) && providerLink(p).isReferral);
}

export const TOTAL_POINTS = TRUST_CRITERIA.reduce((s, c) => s + c.weight, 0);
/** Points, not a percentage: the page prints this rule and readers can add it up. */
export const STRONG_POINTS = 11;

export function trustPoints(p: Provider): number {
  return TRUST_CRITERIA.reduce((s, c) => s + (p.criteria[c.key] ? c.weight : 0), 0);
}

export function providerGrade(provider: Provider) {
  return trustPoints(provider) >= STRONG_POINTS ? "A · Strong" : "B · Moderate";
}

/** A provider's place in its ranked list. Equal points share a place. */
export function placeIn(list: Provider[], p: Provider): { place: number; tied: boolean } {
  const points = trustPoints(p);
  return {
    place: 1 + list.filter((other) => trustPoints(other) > points).length,
    tied: list.some((other) => other !== p && trustPoints(other) === points),
  };
}

/** Listed (gate-passing) providers in a category, ranked by trust points. */
export function rankedByCategory(cat: ProviderCategory): Provider[] {
  return providers
    .filter((p) => p.category === cat && passesGates(p))
    .sort(
      (a, b) => trustPoints(b) - trustPoints(a) || a.name.localeCompare(b.name),
    );
}

export const providers: Provider[] = [
  // ---- Telemedicine ----
  {
    slug: "defy-medical",
    linkChecked: "2026-12-23",
    reading: ["telemedicine-visit", "Prepare for a telemedicine visit"],
    name: "Defy Medical",
    category: "telemedicine",
    url: "https://www.defymedical.com/",
    blurb: "Physician-led men's-health and hormone clinic since 2012; conservative, labs-first, fee-for-service.",
    jurisdictions: "US (state-dependent)",
    licensed: true,
    legitimateChannel: true,
    criteria: {
      thirdPartyVerified: false,
      credentialVerified: true,
      priceTransparent: true,
      privacyRespecting: true,
      noDarkPatterns: true,
      fastAccess: true,
    },
    affiliate: false,
    sourceNote: "Established 2012, physician/NP/pharmacist team; strong TRT-community reputation for depth of care; fee-for-service pricing. Care delivered by licensed, credentialed clinicians.",
  },
  {
    slug: "marek-health",
    linkChecked: "2026-12-23",
    reading: ["read-your-labs", "Read your lab results"],
    name: "Marek Health",
    category: "telemedicine",
    url: "https://marekhealth.com/",
    blurb: "Labs-and-coaching-forward hormone optimization; comprehensive panels with a physician + health-coach model.",
    jurisdictions: "US (state-dependent)",
    licensed: true,
    legitimateChannel: true,
    criteria: {
      thirdPartyVerified: false,
      credentialVerified: true,
      priceTransparent: true,
      privacyRespecting: true,
      noDarkPatterns: true,
      fastAccess: true,
    },
    affiliate: false,
    sourceNote: "Comprehensive multi-system panels; physician + coach interpretation; requires an independently obtained annual physical. Prescribing clinicians are licensed and credentialed.",
  },

  // ---- Pharmacy ----
  {
    slug: "empower-pharmacy",
    linkChecked: "2026-12-23",
    reading: ["product-forms", "Check compounded product forms"],
    name: "Empower Pharmacy",
    category: "pharmacy",
    url: "https://www.empowerpharmacy.com/",
    blurb: "Compounding pharmacy in Houston with a separate FDA-registered outsourcing facility. Fills prescriptions your clinician writes.",
    jurisdictions: "US (state-dependent)",
    record: [
      {
        date: "2026-09-18",
        body: "FDA warning letter",
        text: "Cites insanitary conditions for products meant to be sterile, and large-scale copies of approved semaglutide and tirzepatide products.",
        url: "https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/warning-letters/empower-clinic-services-llc-dba-empower-pharmacy-738238-09182026",
      },
      {
        date: "2025-11-24",
        body: "California Board of Pharmacy",
        text: "Petition to revoke the pharmacy's California probation, in place since January 2023. We have not found the outcome.",
        url: "https://www.pharmacy.ca.gov/enforcement/accusations/ac227437.pdf",
      },
      {
        date: "2025-04-02",
        body: "FDA warning letters",
        text: "Two letters, one for each Houston facility. Both cite insanitary conditions for products meant to be sterile.",
        url: "https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/warning-letters/empower-clinic-services-llc-dba-empower-pharma-700962-04022025",
      },
    ],
    licensed: true,
    legitimateChannel: true,
    criteria: {
      thirdPartyVerified: true,
      credentialVerified: true,
      priceTransparent: false,
      privacyRespecting: true,
      noDarkPatterns: true,
      fastAccess: true,
    },
    affiliate: false,
    sourceNote: "Company states PCAB accreditation (503A) and FDA registration (503B). FDA letters 700962, 700964 and 738238 dispute its sterile practices.",
  },
  {
    slug: "cost-plus-drugs",
    linkChecked: "2026-12-23",
    reading: ["generic-pde5-value", "Compare generic ED pill prices"],
    name: "Mark Cuban Cost Plus Drugs",
    category: "pharmacy",
    url: "https://www.costplusdrugs.com/",
    blurb: "Licensed mail-order pharmacy with published prices, strongest for cheap generic fills.",
    jurisdictions: "US (most states)",
    licensed: true,
    legitimateChannel: true,
    criteria: {
      thirdPartyVerified: false,
      credentialVerified: true,
      priceTransparent: true,
      privacyRespecting: true,
      noDarkPatterns: true,
      fastAccess: true,
    },
    affiliate: false,
    sourceNote: "Licensed mail-order pharmacy; wholesale + flat 15% transparent pricing. Dispensing (generics), not a compounder, included for cheap generic fills.",
  },
];
