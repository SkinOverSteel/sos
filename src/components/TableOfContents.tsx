"use client";

import { useEffect, useState } from "react";

export type TocItem = { id: string; label: string; sub?: boolean };

export function TableOfContents({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1080px)");
    const headings = items.map(item => document.getElementById(item.id));
    let frame = 0;
    function update() {
      frame = 0;
      let current = items[0]?.id;
      for (const heading of headings) {
        if (heading && heading.getBoundingClientRect().top <= innerHeight * .3) current = heading.id;
      }
      setActive(current);
    }
    function schedule() {
      if (wide.matches && !frame) frame = requestAnimationFrame(update);
    }
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [items]);

  return (
    <nav className="sos-toc" aria-label="On this page">
      <p className="sos-toc__label">On this page</p>
      <ul className="sos-toc__list">
        {items.map(it => (
          <li key={it.id}>
            <a href={"#"+it.id}
              className={"sos-toc__link" + (it.sub ? " sos-toc__link--sub" : "")}
              aria-current={active === it.id ? "true" : undefined}>
              {it.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
