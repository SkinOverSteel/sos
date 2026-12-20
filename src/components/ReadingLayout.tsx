import { stages } from "@/assets/brand/signals";
import { Seam } from "@/components/Seam";
import type { ReactNode } from "react";

export default function ReadingLayout({ children }: { children: ReactNode }) {
  return <div className="sos-journal reading-paper"><Seam step={stages.understand.step} />{children}</div>;
}
