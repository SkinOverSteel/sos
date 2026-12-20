import { memo, useEffect, useState } from "react";
import { miiOpacity } from "@/lib/nearme";
import type { HexPath } from "./hex-geometry";

type Props = { paths: HexPath[]; onHover?: (cell: HexPath | null) => void };
const batchSize = 192;

// A layer is immutable. Panning, moving the tooltip and updating the ZIP
// field should never reconcile thousands of SVG paths.
const Batch = memo(function Batch({ paths, start, onHover }: Props & { start: number }) {
  return paths.slice(start, start + batchSize).map(cell => (
    <path
      key={cell.h3}
      data-cell={onHover ? cell.h3 : undefined}
      d={cell.d}
      fill="var(--map-cell, var(--sos-text-hi))"
      fillOpacity={miiOpacity(cell.score)}
      onPointerEnter={onHover && (() => onHover(cell))}
      onPointerLeave={onHover && (event => {
        if (event.pointerType !== "touch") onHover(null);
      })}
    >
      <title>{`MII ${cell.score} · ${cell.n} listings`}</title>
    </path>
  ));
});

export const HexCells = memo(function HexCells({ paths, onHover }: Props) {
  const total = Math.ceil(paths.length / batchSize);
  const [count, setCount] = useState(1);
  useEffect(() => {
    if (!onHover || count >= total) return;
    const frame = requestAnimationFrame(() => setCount(n => n + 1));
    return () => cancelAnimationFrame(frame);
  }, [count, total, onHover]);

  return Array.from({ length: onHover ? Math.min(count, total) : total }, (_, i) => (
    <Batch key={i} start={i * batchSize} paths={paths} onHover={onHover} />
  ));
});
