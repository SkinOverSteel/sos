import { PaperSurface } from "./Surfaces";
import type { ReactNode } from "react";

export default function JournalSurface({ children }: { children: ReactNode }) {
  return <PaperSurface>{children}</PaperSurface>;
}
