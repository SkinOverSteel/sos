"use client";

import { useEffect, useRef } from "react";

function applyTheme(dark: boolean) {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

export function ThemeToggle() {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    try {
      if (input.current && localStorage.getItem("reading-theme") === "dark") {
        input.current.checked = true;
        applyTheme(true);
      }
    } catch { /* Reading preferences are optional. */ }
  }, []);
  return (
    <label className="theme-choice">
      <input type="checkbox" id="dark-paper" ref={input} onChange={event => {
        applyTheme(event.target.checked);
        try { localStorage.setItem("reading-theme", document.documentElement.dataset.theme!); } catch {}
      }} />
      Dark reading
    </label>
  );
}
