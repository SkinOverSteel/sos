"use client";

import { Icon } from "@/components/graphics/Icon";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { category, destination, searchIndex, type SearchItem } from "@/lib/article-search";
import { seriesLabels } from "@/lib/after-hours";
import { evidence } from "@/assets/brand/signals";

export function ArticleSearch() {
  const launcher = useRef<HTMLAnchorElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const [articles, setArticles] = useState<SearchItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const needle = query.trim().toLowerCase();
  const [filter, setFilter] = useState("All");
  const matches = useMemo(() => open && articles ? searchIndex(articles, needle) : [], [open, articles, needle]);
  const loading = useRef(false);
  const groups = [...new Set(matches.map(category))];
  const results = filter === "All" ? matches : matches.filter(item => category(item) === filter);

  function refine(value: string, group = "All") {
    setQuery(value);
    setFilter(group);
    setActive(0);
    dialog.current?.querySelector("ul")?.scrollTo(0, 0);
  }

  const show = useCallback(() => {
    setOpen(true);
    setActive(0);
    dialog.current?.showModal();
    input.current?.focus();
    input.current?.select();
    if (articles || loading.current) return;
    loading.current = true;
    setFailed(false);
    fetch("/article-index.json", { signal: AbortSignal.timeout?.(12000) })
      .then(response => {
        if (!response.ok) throw new Error("Search unavailable");
        return response.json();
      })
      .then(data => {
        if (!Array.isArray(data) || !data.length || !data.every(item =>
          item && typeof item.title === "string" && typeof item.deck === "string" &&
          typeof item.section === "string" && (item.keywords == null || typeof item.keywords === "string") &&
          ("slug" in item
            ? !("href" in item) && typeof item.slug === "string" && Object.hasOwn(evidence, item.grade)
              && (item.moment == null || (typeof item.moment.title === "string" &&
                typeof item.moment.query === "string" && typeof item.moment.deck === "string"))
            : typeof item.href === "string" && /^\/[a-z][a-z0-9/#-]*$/.test(item.href))
        )) throw new Error("Invalid search index");
        setArticles(data);
      })
      .catch(() => setFailed(true))
      .finally(() => { loading.current = false; });
  }, [articles]);

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey ||
          document.querySelector("dialog[open]") ||
          document.activeElement?.closest("input,textarea,select,[contenteditable]")) return;
      event.preventDefault();
      show();
    }
    // Before hydration the launcher is a plain library link with no shortcut.
    const link = launcher.current;
    document.addEventListener("keydown", shortcut);
    link?.setAttribute("aria-keyshortcuts", "/");
    return () => {
      document.removeEventListener("keydown", shortcut);
      link?.removeAttribute("aria-keyshortcuts");
    };
  }, [show]);

  return (
    <>
      <a ref={launcher} className="search-launch" href="/learn" aria-label="Search articles, tools and guides"
        onClick={event => { event.preventDefault(); show(); }}>
        <Icon>
          <circle cx="10" cy="10" r="7" /><path d="M15 15l7 7" />
        </Icon>
        <span>Search</span>
      </a>
      <dialog ref={dialog} className="article-search" aria-label="Search articles, tools and guides" onClose={() => {
        setOpen(false);
        refine("");
        launcher.current?.focus();
      }} onKeyDown={event => {
        if (event.key !== "Tab") return;
        const controls = event.currentTarget.querySelectorAll<HTMLElement>('input, button, a[href]:not([tabindex="-1"])');
        const first = controls[0], last = controls[controls.length - 1];
        if (event.shiftKey ? event.target === first : event.target === last) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }}>
        <div className="flex gap-3">
          <input type="search" className="min-w-0 flex-1" aria-label="Search the library" placeholder="Articles, tools and guides"
            autoComplete="off" spellCheck={false} maxLength={160}
            role="combobox" aria-controls="matches" aria-expanded={open} aria-autocomplete="list"
            aria-activedescendant={results.length ? "match-"+active : undefined}
            ref={input} value={query} onChange={e => refine(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Escape") { e.preventDefault(); dialog.current?.close(); }
              if (!results.length) return;
              if (e.key === "Enter" && !e.nativeEvent.isComposing) window.location.assign(destination(results[active]));
              if (!["ArrowDown","ArrowUp"].includes(e.key)) return;
              e.preventDefault();
              const next = (active + (e.key === "ArrowDown" ? 1 : -1) + results.length) % results.length;
              setActive(next);
              document.getElementById("match-"+next)?.scrollIntoView({block:"nearest"});
            }} />
          <button onClick={() => dialog.current?.close()}>Close</button>
        </div>
        <p role="status" className="my-3">
          {failed ? <>Search unavailable. <a href="/learn">Browse the library</a></>
            : articles && !results.length ? <>No results. <a href="/learn">Browse the library</a> or <a href="/glossary">check the glossary</a>.</>
            : articles ? `${results.length} ${results.length === 1 ? "result" : "results"}` : "Loading search…"}
        </p>
        {failed && <div className="search-ideas">
          <button type="button" onClick={show}>Retry search</button>
        </div>}
        {articles && (!needle || !results.length) && (
          <div className="search-ideas" aria-label="Suggested searches" role="group">
            {["ED", "Blood work", "Free T", "TRT cost"].map(term =>
              <button type="button" key={term} onClick={() => {
                refine(term);
                input.current?.focus();
              }}>{term}</button>)}
          </div>
        )}
        {groups.length > 1 && (
          <div className="search-ideas" role="group" aria-label="Filter results">
            {["All", ...groups].map(group =>
              <button key={group} type="button" aria-pressed={filter === group}
                onClick={() => {
                  refine(query, group);
                  input.current?.focus();
                }}>{group}</button>)}
          </div>
        )}
        <ul id="matches" role="listbox" aria-label="Matching articles and resources">
          {results.map((a,i) => <li key={destination(a)} role="presentation">
            <a role="option" id={"match-"+i} aria-selected={i===active} href={destination(a)} tabIndex={-1}>
              {"slug" in a && a.moment ? a.moment.title : a.title}
              {"slug" in a && a.moment && <small className="block">{a.moment.query}</small>}
              <small className="block">{a.section}{"grade" in a && <> · {evidence[a.grade].label} · {a.afterHoursSeries ? seriesLabels[a.afterHoursSeries] : "Standalone"}</>}</small>
            </a>
          </li>)}
        </ul>
      </dialog>
    </>
  );
}
