import { stages } from "@/assets/brand/signals";
import { Seam } from "@/components/Seam";
import { PaperSurface } from "./Surfaces";
import type { ReactNode } from "react";

export default function ReadingLayout({ children }: { children: ReactNode }) {
  return <PaperSurface className="reading-paper"><Seam step={stages.understand.step} />{children}</PaperSurface>;
}
