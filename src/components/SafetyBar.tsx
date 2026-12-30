"use client";

import { useEffect, useRef } from "react";

export function SafetyBar() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    const bar = ref.current!;
    function reveal(target: EventTarget | null) {
      if (!(target instanceof HTMLElement) || bar.contains(target)) return;
      const overlap = target.getBoundingClientRect().bottom - bar.getBoundingClientRect().top;
      if (overlap > -6) target.scrollIntoView({block: "center", behavior: "instant"});
    }
    function onFocus(event: FocusEvent) {
      reveal(event.target);
    }
    function measure() {
      root.style.setProperty("--safety-height", Math.ceil(bar.getBoundingClientRect().height) + "px");
      if (document.activeElement !== document.body) reveal(document.activeElement);
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    document.addEventListener("focusin", onFocus);
    return () => {
      observer.disconnect();
      document.removeEventListener("focusin", onFocus);
      root.style.removeProperty("--safety-height");
    };
  }, []);
  return (
    <aside ref={ref} className="safety-bar" aria-label="Emergency help">
      <a href="/support">Ring stuck, erection over 4 hours, or severe pain sooner? <strong>Go to the emergency department now.</strong></a>
    </aside>
  );
}
