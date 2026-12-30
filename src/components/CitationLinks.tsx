"use client";

import { useEffect } from "react";

// Direct bookmarks return to the first mention. A marker, including a range,
// gives each selected source a route back to that exact passage.
export function CitationLinks() {
  useEffect(() => {
    const list = document.querySelector(".journal-sources");
    if (!list) return;
    const markers = document.querySelectorAll<HTMLAnchorElement>("article a[data-citations]");
    const first = new Map<string, HTMLAnchorElement>();
    for (const marker of markers) {
      for (const id of marker.dataset.citations!.split(" ")) {
        if (!first.has(id)) first.set(id, marker);
      }
    }
    function select(marker?: HTMLAnchorElement) {
      const ids = marker?.dataset.citations?.split(" ") ?? [];
      for (const [id, fallback] of first) {
        const row = document.getElementById("citation-" + id);
        const link = row?.querySelector<HTMLAnchorElement>(".cite-back");
        if (!row || !link) continue;
        const selected = ids.includes(id);
        row.classList.toggle("citation-hit", selected);
        link.href = "#" + (selected && marker ? marker : fallback).id;
        link.hidden = false;
      }
    }
    function follow(event: MouseEvent) {
      if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const marker = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[data-citations]") : null;
      if (marker) select(marker);
    }
    function reset() {
      const target = list?.querySelector(":target");
      if (!target?.closest(".citation-hit")) select();
    }
    select();
    document.addEventListener("click", follow);
    window.addEventListener("hashchange", reset);
    return () => {
      document.removeEventListener("click", follow);
      window.removeEventListener("hashchange", reset);
    };
  }, []);
  return null;
}
