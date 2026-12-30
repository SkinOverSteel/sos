"use client";

import { useState } from "react";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import type { Article } from "@/lib/articles";

export type Entry = {kind:"edit"; date: string; note: string} | Pick<Article,"slug"|"title"> & {date: string} & (
  {kind:"review"; grade: Article["grade"]} | NonNullable<Article["changes"]>[number]
);
const filters = [["all","All"],["edit","Edit"],["review","Review"],["grade","Grade change"],["correction","Correction"]] as const;

export function UpdateFeed({entries}: {entries: Entry[]}) {
  const [filter,setFilter] = useState<Entry["kind"]|"all">("all");
  const visible = entries.filter(row => filter === "all" || row.kind === filter);
  const years = [...new Set(visible.map(row => row.date.slice(0,4)))];
  return <>
    <div className="flex flex-wrap gap-2 my-5" role="group" aria-label="Filter updates">
      {filters.map(([id,label]) => <button key={id} className="sos-chip" aria-pressed={filter===id}
        onClick={() => setFilter(id)}>{label} <b>{entries.filter(row => id==="all" || row.kind===id).length}</b></button>)}
    </div>
    {!visible.length && <p role="status">No {filter === "grade" ? "grade changes" : filter === "edit" ? "edits" : "corrections"} recorded.</p>}
    <nav aria-label="Years" className="flex gap-4 mb-4">
      {years.map(year => <a key={year} href={"#year-"+year}>{year}</a>)}
    </nav>
    {years.map(year => <section key={year} id={"year-"+year}>
      <h2 className="sos-h2">{year}</h2>
      <ol>{visible.filter(row => row.date.startsWith(year)).map((row,i) =>
        row.kind === "edit" ? <li key={row.date}>
          <time dateTime={row.date}>{new Date(row.date).toLocaleDateString("en-US", {month:"short",day:"numeric",timeZone:"UTC"})}</time>
          {" — "}{row.note}
        </li> :
        <li key={row.slug+row.date+i}>
          <time dateTime={row.date}>{row.date}</time> · {" "}
          {row.kind === "review" ? <>Review <EvidenceBadge grade={row.grade} /></>
            : row.kind === "correction" ? <>Correction · {row.note}</>
            : <>Grade change <EvidenceBadge grade={row.from} /> → <EvidenceBadge grade={row.to} /> · {row.reason}</>}
          <br /><a href={"/learn/"+row.slug}>{row.title}</a>
        </li>
      )}</ol>
    </section>)}
  </>;
}
