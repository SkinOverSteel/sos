import type { ReactNode } from "react";

export default function ReadingLayout({ children }: { children: ReactNode }) {
  return <div className="sos-journal reading-paper">{children}</div>;
}
