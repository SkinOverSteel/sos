"use client";

import Link from "next/link";
import { useState } from "react";
import type { categories, Entry } from "@/lib/reputation-vs-label/registry";
import { EntryMeta } from "./EntryMeta";
import { ArticleArt } from "@/components/EditorialFrame";

export function SeriesBrowser({ entries, sections }: { entries: Entry[]; sections: typeof categories }) {
  const [filter, setFilter] = useState("all");
  const groups = Object.entries(sections).map(([key, name]) => ({
    key, name, items: entries.filter((entry) => entry.category === key),
  }));

  return (
    <div className="sos-lib">
      <div className="sos-lib__controls">
        <div className="sos-lib__chips" role="group" aria-label="Filter by body system">
          {[{ key: "all", name: "All sections", items: entries }, ...groups].map(({ key, name, items }) => (
            <button key={key} type="button" className="sos-chip" aria-pressed={filter === key}
              onClick={() => setFilter(key === filter ? "all" : key)}>
              {name} <b>{items.length}</b>
            </button>
          ))}
        </div>
      </div>
      <div className="sos-lib__results" aria-live="polite">
        {groups.filter(({ key, items }) => filter === "all" ? items.length > 0 : key === filter)
          .map(({ key, name, items }) => (
            <section key={key} className="sos-lib__group" aria-labelledby={key}>
              <div className="sos-lib__head"><h3 id={key} className="sos-h2">{name}</h3></div>
              {items.length === 0 && <p className="sos-note">No entries published in this section yet.</p>}
              <ul className="sos-lib__list">
                {items.map((entry, index) => (
                  <li key={entry.slug}>
                    <Link href={`/reputation-vs-label/${entry.slug}`} className="sos-lib__item" prefetch={false}>
                      {index === 0 && <ArticleArt slug={entry.slug} />}
                      <EntryMeta entry={entry} />
                      <span className="sos-lib__title">{entry.brand} ({entry.generic})</span>
                      <span className="sos-lib__deck">The reputation · {entry.reputation}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
      </div>
    </div>
  );
}
