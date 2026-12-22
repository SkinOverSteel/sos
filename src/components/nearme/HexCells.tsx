import { memo, useLayoutEffect, useRef } from "react";
import { miiOpacity } from "@/lib/nearme";
import type { HexPath } from "./hex-geometry";

type Props = { paths: HexPath[]; onHover?: (cell: HexPath | null) => void };
const batchSize = 192;
const svg = "http://www.w3.org/2000/svg";

// React owns the group. Each immutable layer owns its SVG children, so
// drawing another batch doesn't schedule a render or reconcile prior cells.
export const HexCells = memo(function HexCells({ paths, onHover }: Props) {
  const group = useRef<SVGGElement>(null);

  useLayoutEffect(() => {
    const layer = group.current!;
    const cells = new WeakMap<EventTarget, HexPath>();
    function hover(event: PointerEvent) {
      if (event.target) onHover?.(cells.get(event.target) ?? null);
    }
    function leave(event: PointerEvent) {
      if (event.pointerType !== "touch") onHover?.(null);
    }

    let next = 0;
    let frame = 0;
    function draw() {
      // Outgoing layers are only shown during the short cross-fade.
      const end = onHover ? Math.min(next + batchSize, paths.length) : paths.length;
      const batch = document.createDocumentFragment();
      for (; next < end; next++) {
        const cell = paths[next];
        const path = document.createElementNS(svg, "path");
        path.setAttribute("d", cell.d);
        path.setAttribute("fill-opacity", String(miiOpacity(cell.score)));
        if (onHover) {
          path.setAttribute("data-cell", cell.h3);
          cells.set(path, cell);
          const title = document.createElementNS(svg, "title");
          title.textContent = `MII ${cell.score} · ${cell.n} listings`;
          path.append(title);
        }
        batch.append(path);
      }
      layer.append(batch);
      if (next < paths.length) frame = requestAnimationFrame(draw);
    }

    layer.addEventListener("pointerover", hover);
    layer.addEventListener("pointerleave", leave);
    draw();
    return () => {
      cancelAnimationFrame(frame);
      layer.removeEventListener("pointerover", hover);
      layer.removeEventListener("pointerleave", leave);
      layer.replaceChildren();
    };
  }, [paths, onHover]);

  return <g ref={group} fill="var(--map-cell, var(--sos-text-hi))" />;
});
