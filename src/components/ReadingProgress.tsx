"use client";

import { useEffect, useRef } from "react";

/** Measure the article through its sources, excluding related links and the footer. */
export function ReadingProgress() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const article = el?.closest("article");
    if (!el || !article) return;
    const end = article.querySelector(".journal-sources") ?? article;
    const strip = article.querySelector(".review-strip");
    let raf = 0;
    const update = () => {
      raf = 0;
      const top = article.getBoundingClientRect().top;
      if (strip) strip.classList.toggle("is-stuck", strip.getBoundingClientRect().top <= 0);
      const distance = end.getBoundingClientRect().bottom - top - window.innerHeight;
      const p = distance > 0 ? Math.min(1, Math.max(0, -top / distance)) : 1;
      el.style.setProperty("--p", String(p));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(onScroll);
    observer.observe(article);
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      observer.disconnect();
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return <div ref={ref} className="sos-progress" aria-hidden="true" />;
}
