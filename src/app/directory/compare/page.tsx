import { CostOfCareLink } from "@/components/CostOfCareLink";
import { VisitPrepLinks } from "@/components/VisitPrepLinks";
import { Suspense } from "react";
import { CATEGORY_LABELS, CATEGORY_ORDER, providerLink, rankedByCategory, TRUST_CRITERIA } from "@/lib/providers";
import { Matrix } from "./Matrix";

export const metadata = {title:"Side-by-side comparison", robots:{index:false}};

export default function Page() {
  const listings = CATEGORY_ORDER.flatMap(rankedByCategory).map((provider) => {
    const {slug,name,criteria,unmet,linkChecked,category,jurisdictions,record} = provider;
    return {
      slug,name,record,clinic: category === "telemedicine",checked:linkChecked,category:CATEGORY_LABELS[category],jurisdictions,
      referral: providerLink(provider).isReferral,
      marks:TRUST_CRITERIA.map(({key}) => criteria[key] ? "✓" : unmet?.includes(key) ? "✗" : "–"),
    };
  });
  return <article className="sos-container comparison">
    <a href="/directory">← Provider directory</a>
    <h1 className="sos-h1 my-6">Side-by-side comparison</h1>
    <p className="sos-note">✓ Met · – Not published · ✗ Not met. “Link checked” is the day we last opened the provider’s site, not a review of the criteria. <a href="/directory#ranking">How we rank and who pays us</a></p>
    <Suspense fallback={<p>Loading comparison…</p>}>
      <Matrix listings={listings} criteria={TRUST_CRITERIA} />
    </Suspense>
    <p className="sos-note no-print">Comparing pharmacy quotes? <a href="/prescription-price-gap" target="_blank" rel="noopener noreferrer">The Prescription Price Gap</a> opens in a new tab so your entries stay here.</p>
    <p className="sos-note no-print">For the full guide from the first call to the last bill, see <CostOfCareLink stage="prices" />.</p>
    <VisitPrepLinks />
  </article>;
}
