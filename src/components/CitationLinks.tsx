"use client";

import { useEffect } from "react";

// Resolve the first mention in document order, including FAQ and range markers.
export function CitationLinks() {
  useEffect(() => {
    const markers = document.querySelectorAll<HTMLAnchorElement>("article a[data-citations]");
    const links = document.querySelectorAll<HTMLAnchorElement>(".journal-sources .cite-back");
    for (const marker of markers) {
      for (const id of marker.dataset.citations!.split(" ")) {
        const link = links[Number(id) - 1];
        if (link && link.hidden) {
          link.href = "#" + marker.id;
          link.hidden = false;
        }
      }
    }
    function highlight(event: Event) {
      if (event.type === "popstate" && location.hash.startsWith("#citation-")) return;
      document.querySelectorAll(".citation-hit").forEach(node => node.classList.remove("citation-hit"));
      const marker = event.target instanceof Element ? event.target.closest("a[data-citations]") : null;
      for (const id of marker?.getAttribute("data-citations")?.split(" ") ?? []) {
        document.getElementById("citation-" + id)?.classList.add("citation-hit");
      }
    }
    document.addEventListener("click", highlight);
    window.addEventListener("popstate", highlight);
    return () => {
      document.removeEventListener("click", highlight);
      window.removeEventListener("popstate", highlight);
    };
  }, []);
  return null;
}
