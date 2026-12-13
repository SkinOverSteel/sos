"use client";

import { useEffect } from "react";

/** "Print / save as PDF". With autoPrint, opens the dialog once on load (?print=1). */
export function PrintButton({ autoPrint = false }: { autoPrint?: boolean }) {
  useEffect(() => {
    if (autoPrint) window.print();
  }, [autoPrint]);
  return (
    <button type="button" className="sos-btn sos-btn--primary" onClick={() => window.print()}>
      Print / save as PDF
    </button>
  );
}
