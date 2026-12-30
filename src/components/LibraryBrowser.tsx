"use client";

import { articleMatcher } from "@/lib/article-search";
import { useId, useMemo, useRef, useState } from "react";
import { MomentRow } from "./MomentRow";
import { momentGroups } from "@/lib/moment-groups";
import { moments } from "@/lib/moments";
import { useReady } from "./ReadyForm";
import Link from "next/link";
import type { Grade } from "@/components/EvidenceBadge";
import { EvidenceMark } from "@/components/graphics/Signals";
import { evidence } from "@/assets/brand/signals";
import { seriesIds, seriesLabels, type AfterHoursSeries } from "@/lib/after-hours";
import type { Article } from "@/lib/articles";
import { EmptyState } from "@/components/EmptyState";
import { Prose } from "@/components/Prose";

/**
 * Render the full reading order on the server. Hydration enables private
 * search, sorting and filters without putting the query in a URL.
 */

/** Moments for the sections: why → how to look → what's wrong → what to do → how to buy it safely. */
export const SECTION_ORDER = [
  "Why it matters",
  "Foundations",
  "The workup",
  "Conditions",
  "Treatment & pharmacology",
  "Choosing care",
  "Money & value",
  "Quality & safety",
];

const GRADES: { value: Grade | "all"; label: string }[] = [
  { value: "all", label: "All grades" },
  ...(Object.keys(evidence) as Grade[]).map(value => ({ value, label: evidence[value].label })),
];

function sectionRank(s: string) {
  const i = SECTION_ORDER.indexOf(s);
  return i === -1 ? SECTION_ORDER.length : i;
}

export function LibraryBrowser({ articles }: { articles: Article[] }) {
  const ready = useReady();
  const [sort, setSort] = useState("reading");
  const [section, setSection] = useState<string>("all");
  const [grade, setGrade] = useState<Grade | "all">("all");
  const [series, setSeries] = useState<AfterHoursSeries | "all">("all");
  const [q, setQ] = useState("");
  const library = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const searchId = useId();
  const countId = useId();

  const sections = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of articles) counts.set(a.section, (counts.get(a.section) ?? 0) + 1);
    return [...counts.entries()]
      .sort((a, b) => sectionRank(a[0]) - sectionRank(b[0]))
      .map(([name, count]) => ({ name, count }));
  }, [articles]);

  const needle = q.trim().toLowerCase();
  const searchable = useMemo(() => articles.map(a => ({ ...a, moment: moments[a.slug] })), [articles]);
  const matches = useMemo(() => articleMatcher(needle), [needle]);
  const filtered = useMemo(
    () =>
      searchable
        .filter((a) => section === "all" || a.section === section)
        .filter((a) => series === "all" || a.afterHoursSeries === series)
        .filter((a) => grade === "all" || a.grade === grade)
        .filter(matches)
        .sort(
          (a, b) =>
            sort === "review" ? b.reviewed.localeCompare(a.reviewed) :
            sort === "grade" ? GRADES.findIndex(g => g.value === a.grade) - GRADES.findIndex(g => g.value === b.grade) : 0,
        ),
    [searchable, section, grade, series, matches, sort],
  );

  const groups = useMemo(() => {
    const bySlug = new Map(filtered.map(a => [a.slug, a]));
    return momentGroups.map(({ id, name, slugs }) => ({
      id, name,
      list: sort === "reading"
        ? slugs.flatMap(slug => bySlug.get(slug) ?? [])
        : filtered.filter(a => slugs.includes(a.slug)),
    })).filter(group => group.list.length);
  }, [filtered, sort]);

  const isFiltered = section !== "all" || grade !== "all" || series !== "all" || needle !== "";

  function showFirstResult() {
    const list = library.current;
    if (list && window.matchMedia("(min-width: 936px)").matches && list.getBoundingClientRect().top < 0) list.scrollIntoView();
  }

  function reset() {
    showFirstResult();
    setSection("all");
    setGrade("all");
    setSeries("all");
    setQ("");
    search.current?.focus();
  }

  return (
    <div id="library" className="sos-lib" ref={library}>
      <div className="sos-lib__controls" inert={!ready}>
        <div className="sos-lib__search">
          <label htmlFor={searchId} className="sos-label">
            Find an article
          </label>
          <input
            ref={search}
            id={searchId}
            className="sos-field"
            type="search"
            placeholder="trimix, Peyronie’s, hematocrit…"
            value={q}
            onChange={(e) => { showFirstResult(); setQ(e.target.value); }}
            autoComplete="off"
            aria-describedby={countId}
          />
        </div>

        <details className="library-filters">
          <summary>Filter and sort</summary>
          <label className="flex items-center justify-between gap-2 mb-3">Sort
            <select value={sort} onChange={e => { showFirstResult(); setSort(e.target.value); }}>
              <option value="reading">Reading order</option>
              <option value="review">Review date</option>
              <option value="grade">Grade</option>
            </select>
          </label>
          <div className="sos-lib__chips" role="group" aria-label="Filter by section">
            <button
              type="button"
              className="sos-chip"
              aria-pressed={section === "all"}
              onClick={() => { showFirstResult(); setSection("all"); }}
            >
              All sections <b>{articles.length}</b>
            </button>
            {sections.map((s) => (
              <button
                key={s.name}
                type="button"
                className="sos-chip"
                aria-pressed={section === s.name}
                onClick={() => { showFirstResult(); setSection(section === s.name ? "all" : s.name); }}
              >
                {s.name} <b>{s.count}</b>
              </button>
            ))}
          </div>

          <div className="sos-lib__chips" role="group" aria-label="Filter by series">
            <Link prefetch={false} href="/series">Browse series</Link>
            {(["all", ...seriesIds] as const).map((id) => (
              <button
                key={id}
                type="button"
                className="sos-chip"
                aria-pressed={series === id}
                onClick={() => { showFirstResult(); setSeries(series === id ? "all" : id); }}
              >
                {id === "all" ? "All" : seriesLabels[id]}
              </button>
            ))}
          </div>

          <div className="sos-lib__row">
            <div className="sos-seg" role="group" aria-label="Filter by evidence grade">
              {GRADES.map((g) => (
                <button
                  key={g.value}
                  type="button"
                  aria-pressed={grade === g.value}
                  onClick={() => { showFirstResult(); setGrade(g.value); }}
                >
                  {g.value !== "all" && <EvidenceMark grade={g.value} />}
                  {g.label} ({articles.filter(a => g.value === "all" || a.grade === g.value).length})
                </button>
              ))}
            </div>
          </div>
        </details>
        <div className="sos-lib__row">
          <p id={countId} className="sos-note sos-lib__count" aria-live="polite">
            {filtered.length === articles.length
              ? `${articles.length} articles`
              : `${filtered.length} of ${articles.length} articles`}
            {isFiltered && (
              <>
                {" · "}
                <button type="button" className="sos-lib__reset" onClick={reset}>
                  Clear filters
                </button>
              </>
            )}
          </p>
        </div>
      </div>

      {groups.length > 1 && (
        <nav className="sos-lib__jumps" aria-label="Jump to a moment">
          {groups.map(({id, name}) => <a key={id} href={`#${id}`}>{name}</a>)}
        </nav>
      )}

      <div className="sos-lib__results">
        {groups.length === 0 ? (
          <EmptyState variant="deep" className="sos-lib__empty">
            <Prose size="base" style={{ marginBottom: "var(--sos-empty-prose-gap)" }}>
              Nothing in the library matches that yet.
            </Prose>
            <p className="sos-note">
              Try a broader word, or{" "}
              <button type="button" className="sos-lib__reset" onClick={reset}>
                clear the filters
              </button>
              . If the question is urgent, <Link prefetch={false} href="/support">Support</Link> is one tap away.
            </p>
          </EmptyState>
        ) : (
          groups.map(({id, name, list}) => (
            <section key={id} id={id} className="sos-lib__group" aria-labelledby={`lib-${id}`}>
              <div className="sos-lib__head">
                <h2 id={`lib-${id}`} className="sos-h2">
                  <a href={`#${id}`}>{name}</a>
                </h2>
                {groups.length > 1 && (
                  <span className="sos-note">
                    {list.length} {list.length === 1 ? "article" : "articles"}
                  </span>
                )}
              </div>
              <ul className="sos-lib__list">
                {list.map(a => (
                  <li key={a.slug}><MomentRow article={a} /></li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
