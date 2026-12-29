"use client";

import { useEffect, useRef } from "react";

export function SafetyBar() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    const bar = ref.current!;
    const observer = new ResizeObserver(() => {
      root.style.setProperty("--safety-height", bar.offsetHeight + "px");
    });
    observer.observe(bar);
    // Sticky positioning can leave an already visible focus target behind
    // the bar. Correct that case, including reverse tabbing through long forms.
    function reveal(event: FocusEvent) {
      const target = event.target;
      if (!(target instanceof HTMLElement) || bar.contains(target)) return;
      const overlap = target.getBoundingClientRect().bottom - bar.getBoundingClientRect().top;
      if (overlap > 0) target.scrollIntoView({block: "center", behavior: "instant"});
    }
    document.addEventListener("focusin", reveal);
    return () => {
      observer.disconnect();
      document.removeEventListener("focusin", reveal);
      root.style.removeProperty("--safety-height");
    };
  }, []);
  return (
    <aside ref={ref} className="safety-bar" aria-label="Emergency help">
      <a href="/support">Ring stuck, erection over 4 hours, or severe pain sooner? <strong>Go to the emergency department now.</strong></a>
    </aside>
  );
}
