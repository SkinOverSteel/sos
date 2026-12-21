import type { ReactNode } from "react";

export default function JournalSurface({ children }: { children: ReactNode }) {
  return <div className="sos-paper">{children}</div>;
}
