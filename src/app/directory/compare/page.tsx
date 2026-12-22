import { Suspense } from "react";
import { CATEGORY_ORDER, rankedByCategory, TRUST_CRITERIA } from "@/lib/providers";
import { Matrix } from "./Matrix";

export const metadata = {title:"Compare providers", robots:{index:false}};

export default function Page() {
  const listings = CATEGORY_ORDER.flatMap(rankedByCategory).map(({slug,name,criteria,unmet,linkChecked}) => ({
    slug,name,checked:linkChecked,
    marks:TRUST_CRITERIA.map(({key}) => criteria[key] ? "✓" : unmet?.includes(key) ? "✗" : "–"),
  }));
  return <article className="sos-container comparison">
    <a href="/directory">← Provider directory</a>
    <h1 className="sos-h1 my-6">Compare providers</h1>
    <p className="sos-note">✓ Met · – Not published · ✗ Not met. Last checked refers to the provider link.</p>
    <Suspense fallback={<p>Loading comparison…</p>}>
      <Matrix listings={listings} criteria={TRUST_CRITERIA} />
    </Suspense>
  </article>;
}
