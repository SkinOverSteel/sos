"use client";

import { Icon } from "@/components/graphics/Icon";

import { useCallback, useEffect, useRef, useState } from "react";
import { destination, searchIndex, type SearchItem } from "@/lib/article-search";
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
  const results = open && articles ? searchIndex(articles, needle) : [];

  const show = useCallback(() => {
    setOpen(true);
    setActive(0);
    dialog.current?.showModal();
    input.current?.focus();
    input.current?.select();
    if (articles) return;
    setFailed(false);
    fetch("/article-index.json")
      .then(response => {
        if (!response.ok) throw new Error("Search unavailable");
        return response.json();
      })
      .then(setArticles)
      .catch(() => setFailed(true));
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
            role="combobox" aria-controls="matches" aria-expanded={open} aria-autocomplete="list"
            aria-activedescendant={results.length ? "match-"+active : undefined}
            ref={input} value={query} onChange={e => { setQuery(e.target.value); setActive(0); dialog.current?.querySelector("ul")?.scrollTo(0,0); }}
            onKeyDown={e => {
              if (e.key === "Escape") { e.preventDefault(); dialog.current?.close(); }
              if (!results.length) return;
              if (e.key === "Enter") window.location.assign(destination(results[active]));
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
            : articles ? `${results.length} results` : "Loading search…"}
        </p>
        {articles && (!needle || !results.length) && (
          <div className="search-ideas" aria-label="Suggested searches" role="group">
            {["ED", "Blood work", "Free T", "TRT cost"].map(term =>
              <button type="button" key={term} onClick={() => {
                setActive(0);
                setQuery(term);
                input.current?.focus();
                dialog.current?.querySelector("ul")?.scrollTo(0,0);
              }}>{term}</button>)}
          </div>
        )}
        <ul id="matches" role="listbox" aria-label="Matching articles and resources">
          {results.map((a,i) => <li key={destination(a)} role="presentation">
            <a role="option" id={"match-"+i} aria-selected={i===active} href={destination(a)} tabIndex={-1}>{a.title}
              <small className="block">{a.section}{"grade" in a && <> · {evidence[a.grade].label} · {a.afterHoursSeries ? seriesLabels[a.afterHoursSeries] : "Standalone"}</>}</small>
            </a>
          </li>)}
        </ul>
      </dialog>
    </>
  );
}
