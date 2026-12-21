"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { miiBand, miiOpacity } from "@/lib/nearme";
import { dataUrl } from "@/lib/nearme-data";
import { GeoLayer } from "./GeoLayer";

import { type Bbox, projectPoint, US_VIEW } from "./view";
import { HexCells } from "./HexCells";
import type { CompactLayer, DecodeRequest, HexPath } from "./hex-geometry";

export { US_VIEW, type Bbox };

/**
 * Hex map rendered as SVG from the exported GeoJSON (no tile server, no
 * third-party script, so the site's CSP stays closed). Works for any region
 * the ETL exported: "us" (r4/r5), "states/tx" (r6/r7), "metros/dfw"
 * (r7/r8/r9). The resolution follows zoom. Colour is accent opacity by MII,
 * quantised to the legend bands, over the land drawn by GeoLayer — the map
 * reads as instrumentation on the steel ground, not a heatmap.
 *
 * Interaction: wheel / pinch / buttons / double-click to zoom (toward the
 * cursor), drag to pan, hover or focus a hex for its reading. Keyboard: +/-
 * zoom, arrows pan. Zoom and pan ease with requestAnimationFrame and the
 * resolution tiers cross-fade; both collapse to an instant jump under
 * prefers-reduced-motion.
 */

const empty: HexPath[] = [];

type Props = {
  /** Path in the data store, e.g. "us", "states/tx", "metros/dfw". */
  region: string;
  /** Resolutions the region exported, low to high. */
  resolutions: number[];
  bbox: Bbox;
  /** Labels to draw (cities, metros). */
  labels?: { name: string; lat: number; lon: number }[];
  /** lat/lon to center on and mark (the member's zip centroid). */
  focus?: { lat: number; lon: number; label?: string } | null;
  height?: number;
  initialZoom?: number;
  showReadout?: boolean;
  /** Render the band ramp as an overlay card inside the map. */
  showLegend?: boolean;
  /** Use the nationally normalised score instead of the region's own. */
  national?: boolean;
};

const W = 900;
const EASE = 0.3; // per-frame approach fraction for zoom/pan
const DEG_PER_25MI = 25 / 69; // ~0.362° of latitude

type View = { z: number; cx: number; cy: number };

export function HexMap({
  region, resolutions, bbox, labels = [], focus,
  height = 520, initialZoom = 1, showReadout = true, showLegend = false, national = false,
}: Props) {
  // Height keeps hexes regular: a degree of longitude shrinks with latitude.
  const midLat = (bbox.north + bbox.south) / 2;
  const H = Math.round((W * (bbox.north - bbox.south)) / ((bbox.east - bbox.west) * Math.cos((midLat * Math.PI) / 180)));
  // Stable across renders so the geography layer's path memoisation holds.
  const project = useCallback(
    (lon: number, lat: number) => projectPoint({ bbox, width: W, height: H }, lon, lat),
    [bbox, H],
  );

  const home = useCallback(
    (): View => ({ z: initialZoom, ...(focus ? pt(project(focus.lon, focus.lat)) : { cx: W / 2, cy: H / 2 }) }),
    // focus is read once for the initial frame; later focus changes are an effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [project, initialZoom],
  );

  // Displayed view is state (read during render); the tween target and the
  // rAF handle live in refs (touched only in handlers, effects, and the loop).
  const [view, setView] = useState<View>(home);
  const viewRef = useRef<View>(view);
  const target = useRef<View>(view);
  const raf = useRef<number | null>(null);
  const reduced = useRef(false);
  useEffect(() => {
    viewRef.current = view;
  }, [view]);

  const [layers, setLayers] = useState<Record<number, HexPath[]>>({});
  const [selected, setSelected] = useState<HexPath | null>(null);
  // Resolution follows zoom. Keep the last available layer while loading.
  const step = Math.min(resolutions.length - 1, Math.max(0, Math.floor(Math.log2(view.z) + 0.4)));
  const res = resolutions[step];
  const paths = layers[res] ?? resolutions.map(r => layers[r]).find(Boolean) ?? empty;
  const hover = selected && paths.includes(selected) ? selected : null;
  // Cursor-following tooltip: position in container coords, plus edge flips.
  const [tip, setTip] = useState<{ x: number; y: number; flipX: boolean; flipY: boolean } | null>(null);
  const hoverRef = useRef<HexPath | null>(null);
  useEffect(() => {
    hoverRef.current = hover;
  }, [hover]);
  const [error, setError] = useState(false);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; y: number; cx: number; cy: number } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const maxZoom = 2 ** (resolutions.length + 1);
  const clampZoom = useCallback((z: number) => Math.min(maxZoom, Math.max(0.8, z)), [maxZoom]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduced.current = mq.matches;
    const on = () => (reduced.current = mq.matches);
    mq.addEventListener("change", on);
    return () => {
      mq.removeEventListener("change", on);
      if (raf.current != null) cancelAnimationFrame(raf.current);
    };
  }, []);

  const tickRef = useRef<() => void>(undefined);
  const tick = useCallback(() => {
    const v = viewRef.current, t = target.current;
    const dz = t.z - v.z, dcx = t.cx - v.cx, dcy = t.cy - v.cy;
    if (Math.abs(dz) < t.z * 0.002 && Math.abs(dcx) < 0.2 && Math.abs(dcy) < 0.2) {
      viewRef.current = { ...t };
      raf.current = null;
    } else {
      viewRef.current = { z: v.z + dz * EASE, cx: v.cx + dcx * EASE, cy: v.cy + dcy * EASE };
      raf.current = requestAnimationFrame(() => tickRef.current?.());
    }
    setView(viewRef.current);
  }, []);
  useEffect(() => {
    tickRef.current = tick;
  }, [tick]);

  const animateTo = useCallback(
    (z: number, cx: number, cy: number) => {
      target.current = { z: clampZoom(z), cx, cy };
      if (reduced.current) {
        viewRef.current = { ...target.current };
        if (raf.current != null) { cancelAnimationFrame(raf.current); raf.current = null; }
        setView(viewRef.current);
      } else if (raf.current == null) {
        raf.current = requestAnimationFrame(tick);
      }
    },
    [clampZoom, tick],
  );

  const jump = useCallback(
    (z: number, cx: number, cy: number) => {
      const next = { z: clampZoom(z), cx, cy };
      target.current = next;
      viewRef.current = next;
      if (raf.current != null) { cancelAnimationFrame(raf.current); raf.current = null; }
      setView(next);
    },
    [clampZoom],
  );

  // Recentre on a new focus (same region — a changed region remounts the map).
  const focusKey = focus ? `${focus.lat},${focus.lon}` : "";
  useEffect(() => {
    if (!focus) return;
    const [cx, cy] = project(focus.lon, focus.lat);
    animateTo(Math.max(viewRef.current.z, 3), cx, cy);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusKey]);

  // The visible viewBox for a view, clamped so the map can't be dragged away.
  const boxOf = useCallback((v: View) => {
    const vw = W / v.z, vh = H / v.z;
    const vx = Math.min(Math.max(v.cx - vw / 2, -W * 0.2), W * 1.2 - vw);
    const vy = Math.min(Math.max(v.cy - vh / 2, -H * 0.2), H * 1.2 - vh);
    return { vx, vy, vw, vh };
  }, [H]);

  const z = view.z;
  const { vx, vy, vw, vh } = boxOf(view);

  useEffect(() => {
    if (layers[res]) return;
    const controller = new AbortController();
    let worker: Worker | undefined;

    async function load() {
      const response = await fetch(dataUrl(`${region}/hex-r${res}.json`), { signal: controller.signal });
      if (!response.ok) throw new Error("Map data unavailable");
      const layer: CompactLayer = await response.json();
      if (controller.signal.aborted) return;
      const request: DecodeRequest = { layer, national, bbox, width: W, height: H };
      const publish = (cells: HexPath[]) => {
        worker?.terminate();
        if (controller.signal.aborted) return;
        setError(false);
        setLayers(current => ({ ...current, [res]: cells }));
      };
      // A failed worker download must not disable the map.
      const fallback = async () => {
        worker?.terminate();
        const { decode } = await import("./hex-geometry");
        if (!controller.signal.aborted) publish(decode(request));
      };
      try {
        worker = new Worker(new URL("./hex.worker.ts", import.meta.url));
        worker.onmessage = (e: MessageEvent<HexPath[]>) => publish(e.data);
        worker.onerror = () => fallback().catch(fail);
        worker.postMessage(request);
      } catch {
        await fallback();
      }
    }
    function fail() {
      if (!controller.signal.aborted) setError(true);
    }
    load().catch(fail);
    return () => {
      controller.abort();
      worker?.terminate();
    };
  }, [region, res, layers, national, bbox, H]);

  // Cross-fade the outgoing resolution out as the new one fades in.
  const [exit, setExit] = useState<{ paths: HexPath[]; id: number; op: number } | null>(null);
  const [enterOp, setEnterOp] = useState(1);
  const prevPaths = useRef(paths);
  const fadeId = useRef(0);
  useEffect(() => {
    if (prevPaths.current !== paths) {
      if (prevPaths.current.length && !reduced.current) {
        const id = ++fadeId.current;
        setExit({ paths: prevPaths.current, id, op: 1 });
        setEnterOp(0);
        const r1 = requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            setEnterOp(1);
            setExit((e) => (e && e.id === id ? { ...e, op: 0 } : e));
          }),
        );
        const t = setTimeout(() => setExit((e) => (e && e.id === id ? null : e)), 220);
        prevPaths.current = paths;
        return () => { cancelAnimationFrame(r1); clearTimeout(t); };
      }
    }
    prevPaths.current = paths;
  }, [paths]);

  // The SVG uses xMidYMid meet: the smaller dimension sets its scale.
  const [baseScale, setBaseScale] = useState(1);
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const observer = new ResizeObserver(([{ contentRect }]) => {
      const scale = Math.min(contentRect.width / W, contentRect.height / H);
      if (scale > 0) setBaseScale(scale);
    });
    observer.observe(svg);
    return () => observer.disconnect();
  }, [H]);
  const labelPx = 12 / (baseScale * z);
  const zoomBy = (k: number) => animateTo(viewRef.current.z * k, viewRef.current.cx, viewRef.current.cy);
  const zoomAt = (k: number, fx: number, fy: number) => {
    const b = boxOf(viewRef.current);
    const worldX = b.vx + fx * b.vw, worldY = b.vy + fy * b.vh;
    const nz = clampZoom(viewRef.current.z * k);
    const nvw = W / nz, nvh = H / nz;
    animateTo(nz, worldX + nvw * (0.5 - fx), worldY + nvh * (0.5 - fy));
  };
  const pan = (dx: number, dy: number) => animateTo(viewRef.current.z, viewRef.current.cx + dx / z, viewRef.current.cy + dy / z);
  const frac = (e: { clientX: number; clientY: number }) => {
    const r = svgRef.current!.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height] as const;
  };

  const focusXY = focus ? project(focus.lon, focus.lat) : null;
  const ring25 = focus ? Math.abs(project(focus.lon, focus.lat + DEG_PER_25MI)[1] - project(focus.lon, focus.lat)[1]) : 0;

  return (
    <div className="sos-frame sos-map-frame" style={{ position: "relative", overflow: "hidden" }}>
      <div className="map-plot" style={{ position: "relative" }}>
        <svg
          ref={svgRef}
          role="img"
          aria-label="Hex map colored by Metabolic Infrastructure Index. Arrow keys pan, plus and minus zoom, Enter reads the nearest cell to the center."
          tabIndex={0}
          viewBox={`${vx} ${vy} ${vw} ${vh}`}
          style={{ display: "block", width: "100%", height, cursor: dragging ? "grabbing" : "grab", outline: "none", touchAction: "none" }}
          onWheel={(e) => {
            e.preventDefault();
            const [fx, fy] = frac(e);
            zoomAt(e.deltaY < 0 ? 1.18 : 1 / 1.18, fx, fy);
          }}
          onDoubleClick={(e) => {
            const [fx, fy] = frac(e);
            zoomAt(1.8, fx, fy);
          }}
          onPointerDown={(e) => {
            drag.current = { x: e.clientX, y: e.clientY, cx: viewRef.current.cx, cy: viewRef.current.cy };
            setDragging(true);
            setTip(null);
            (e.target as Element).setPointerCapture?.(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!svgRef.current) return;
            if (drag.current) {
              const scale = W / viewRef.current.z / svgRef.current.clientWidth;
              jump(viewRef.current.z, drag.current.cx - (e.clientX - drag.current.x) * scale, drag.current.cy - (e.clientY - drag.current.y) * scale);
              return;
            }
            if (hoverRef.current) {
              const r = svgRef.current.getBoundingClientRect();
              const x = e.clientX - r.left, y = e.clientY - r.top;
              setTip({ x, y, flipX: x > r.width - 190, flipY: y > r.height - 96 });
            }
          }}
          onPointerUp={(event) => {
            const start = drag.current;
            if (event.pointerType === "touch" && start && Math.hypot(event.clientX - start.x, event.clientY - start.y) < 6) {
              const cell = document.elementFromPoint(event.clientX, event.clientY)?.getAttribute("data-cell");
              setSelected(paths.find(p => p.h3 === cell) ?? null);
            }
            drag.current = null;
            setDragging(false);
          }}
          onPointerCancel={() => { drag.current = null; setDragging(false); }}
          onPointerLeave={(event) => {
            drag.current = null;
            setDragging(false);
            if (event.pointerType !== "touch") setSelected(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "+" || e.key === "=") zoomBy(1.25);
            else if (e.key === "-") zoomBy(0.8);
            else if (e.key === "ArrowLeft") pan(-40, 0);
            else if (e.key === "ArrowRight") pan(40, 0);
            else if (e.key === "ArrowUp") pan(0, -40);
            else if (e.key === "ArrowDown") pan(0, 40);
            else if (e.key === "Enter") {
              // Read the closest visible cell to the center after keyboard panning.
              let distance = Infinity;
              let closest: HexPath | null = null;
              for (const f of paths) {
                const { x, y } = f;
                if (x < vx || x > vx + vw || y < vy || y > vy + vh) continue;
                const d = Math.hypot(x - vx - vw / 2, y - vy - vh / 2);
                if (d < distance) { closest = f; distance = d; }
              }
              setSelected(closest);
              setTip(null);
            } else return;
            e.preventDefault();
          }}
        >
          <rect x={-W} y={-H} width={W * 3} height={H * 3} fill="var(--sos-e0)" />
          <GeoLayer project={project} region={region} zoom={z} labelPx={labelPx} metros={labels} left={vx} right={vx + vw}>
            {exit && (
              <g style={{ opacity: exit.op, transition: "opacity 200ms ease", pointerEvents: "none" }}>
                <HexCells paths={exit.paths} />
              </g>
            )}
            <g style={{ opacity: enterOp, transition: "opacity 200ms ease" }}>
              <HexCells paths={paths} onHover={setSelected} />
              {hover && (
                <path d={hover.d} fill="var(--sos-text-hi)" stroke="var(--sos-e0)" strokeWidth={0.8 / z} pointerEvents="none" />
              )}
            </g>
          </GeoLayer>
          {focusXY && (
            <g transform={`translate(${focusXY[0]} ${focusXY[1]})`} style={{ pointerEvents: "none" }}>
              {ring25 > 0 && (
                <circle r={ring25} fill="none" stroke="var(--sos-text-md)" strokeOpacity={0.5} strokeWidth={0.8 / z} strokeDasharray={`${3 / z} ${3 / z}`} />
              )}
              <circle r={12 / z} fill="none" stroke="var(--sos-copper-hot)" strokeWidth={2 / z} />
              <circle r={9 / z} fill="none" stroke="var(--sos-text-hi)" strokeWidth={1.4 / z} />
              <circle r={2.5 / z} fill="var(--sos-text-hi)" />
            </g>
          )}
        </svg>

        <div style={{ position: "absolute", top: 10, right: 10, display: "flex", gap: 4 }}>
          <button type="button" aria-label="Zoom in" onClick={() => zoomBy(1.3)} style={btn}>+</button>
          <button type="button" aria-label="Zoom out" onClick={() => zoomBy(1 / 1.3)} style={btn}>−</button>
          <button type="button" aria-label="Reset view" onClick={() => animateTo(home().z, home().cx, home().cy)} style={{ ...btn, fontSize: 13 }}>⟲</button>
        </div>

        {hover && tip && !dragging && (
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              left: tip.x + (tip.flipX ? -14 : 14),
              top: tip.y + (tip.flipY ? -14 : 14),
              transform: `translate(${tip.flipX ? "-100%" : "0"}, ${tip.flipY ? "-100%" : "0"})`,
              pointerEvents: "none",
              fontFamily: "var(--sos-mono)",
              fontSize: 11.5,
              lineHeight: 1.5,
              letterSpacing: "0.03em",
              color: "var(--sos-text-md)",
              background: "var(--sos-e0)",
              border: "1px solid var(--sos-line)",
              borderRadius: "var(--journal-radius)",
              padding: "7px 9px",
              whiteSpace: "nowrap",
              zIndex: 2,
            }}
          >
            <div>
              <b style={{ color: "var(--sos-text-hi)", fontSize: 13 }}>MII {hover.score}</b>
              <span style={{ color: "var(--sos-copper-hot)" }}> · {miiBand(hover.score)}</span>
            </div>
            <div style={{ color: "var(--sos-text-lo)" }}>
              TRT {hover.trt} · GLP-1 {hover.glp1} · Rx {hover.pharmacy} · gym {hover.gym}
            </div>
            <div style={{ color: "var(--sos-text-lo)" }}>
              {hover.n} listings{hover.registry ? " · registry only" : ""}
            </div>
          </div>
        )}

        {showReadout && (
          <div
            className="map-readout"
            aria-live="polite"

          >
            {error ? (
              "Map data unavailable."
            ) : hover ? (
              <>
                <b style={{ color: "var(--sos-text-hi)" }}>MII {hover.score}</b> · {miiBand(hover.score)} · r{res}
                {hover.registry ? " · registry layers only" : ""}
                <br />
                TRT {hover.trt} · GLP-1 {hover.glp1} · Rx {hover.pharmacy} · gym {hover.gym}
              </>
            ) : (
              <>
                Drag to pan · use + and − to zoom
              </>
            )}
          </div>
        )}
      </div>
      {showLegend && (
        <div className="density-legend">
          <div style={{ color: "var(--sos-text-lo)", textTransform: "uppercase", marginBottom: 2 }}>Hex shading · MII</div>
          {[80, 60, 35, 10].map((v) => (
            <div key={v} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span aria-hidden="true" style={{ width: 14, height: 14, clipPath: "polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)", background: "var(--map-cell, var(--sos-text-hi))", opacity: miiOpacity(v), border: "1px solid var(--sos-line)" }} />
              {miiBand(v)} {v >= 75 ? "75–100" : v >= 50 ? "50–74" : v >= 25 ? "25–49" : "0–24"}
            </div>
          ))}
        </div>
      )}

    </div>
  );
}

const pt = ([cx, cy]: [number, number]) => ({ cx, cy });

const btn: React.CSSProperties = {
  width: 34,
  height: 34,
  fontFamily: "var(--sos-mono)",
  fontSize: 18,
  lineHeight: 1,
  color: "var(--sos-text-hi)",
  background: "var(--sos-e2)",
  border: "1px solid var(--sos-line)",
  borderRadius: "var(--journal-radius)",
  cursor: "pointer",
};

/** Continental US box for the national overview; Alaska and Hawaii sit off-canvas and can be panned to. */
