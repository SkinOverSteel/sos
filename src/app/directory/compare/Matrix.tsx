"use client";

import { useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import type { TrustCriterion } from "@/lib/providers";

const narrow = () => window.matchMedia("screen and (max-width: 719px)");
function subscribe(update: () => void) {
  const media = narrow();
  media.addEventListener("change",update);
  return () => media.removeEventListener("change",update);
}

type Listing = {slug:string; name:string; marks:string[]; checked?:string};

export function Matrix({listings,criteria}: {listings:Listing[]; criteria:TrustCriterion[]}) {
  const params = useSearchParams();
  const mobile = useSyncExternalStore(subscribe, () => narrow().matches, () => false);
  const selected = [...new Set(["a","b","c"].map(key => params.get(key)))]
    .map(slug => listings.find(item => item.slug === slug)).filter(item => !!item);
  if (!selected.length) return <p className="my-6"><a href="/directory">Choose up to three providers in the directory.</a></p>;

  const names = selected.map(item => item.name);
  const labels = [...criteria.map(({label,weight}) => <>{label}<small>Weight {weight}</small></>), "Last checked"];
  const values = selected.map(({marks,checked}) => [...marks,checked ?? "Unknown"]);
  const columns = mobile ? labels : names;
  const rows = mobile ? names : labels;
  return <div className="matrix" role="region" aria-label="Provider comparison" tabIndex={0}>
    <table>
      <thead><tr><th scope="col">{mobile ? "Provider" : "Criterion"}</th>
        {columns.map((column,i) => <th scope="col" key={i}>{column}</th>)}
      </tr></thead>
      <tbody>{rows.map((row,i) => <tr key={i}>
        <th scope="row">{row}</th>
        {columns.map((_,j) => {
          const value = mobile ? values[i][j] : values[j][i];
          const label = ({"✓":"Met","–":"Not published","✗":"Not met"} as Record<string,string>)[value];
          return <td key={j}>{label ? <span role="img" aria-label={label} title={label}>{value}</span> : value}</td>;
        })}
      </tr>)}</tbody>
    </table>
  </div>;
}
