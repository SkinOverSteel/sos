"use client";

export function PrintSheet() {
  return <button type="button" className="no-print" onClick={() => window.print()}>
    Print call sheet
  </button>;
}
