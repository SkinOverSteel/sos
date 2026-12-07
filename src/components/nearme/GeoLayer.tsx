"use client";

import { type ReactNode, useEffect, useMemo, useState } from "react";

/**
 * The static geography that sits UNDER the hex grid: US land as the E1 "steel"
 * ground over the E0 water the SVG already paints, state borders, and — at
 * state/metro scale — the county grid. It gives the hexes a coastline and a
 * state line to sit against, the way a vector basemap would, but it is just
 * simplified outlines served same-origin from /public/geo (built by
 * scripts/build-geo.mjs), so the site's CSP stays closed: no tile server, no
 * third-party script, no runtime decoder.
 *
 * Everything is drawn with the HexMap's own lon/lat -> viewBox projection, so
 * it registers exactly with the hexes at every zoom and pan.
 */

type Project = (lon: number, lat: number) => [number, number];
type Ring = [number, number][];
type Nation = { polys: Ring[][] };
type States = { lines: Ring[]; labels: { a: string; lon: number; lat: number }[] };
type Counties = { lines: Ring[]; major: Ring[] };

// Where the simplified US geography outlines are served from. Unset (dev and
// any build without it), the files are staged into public/geo and served
// same-origin; in production NEXT_PUBLIC_GEO_BASE points at the Vercel Blob
// store (same store as the data shards) so ~1 MB of outlines stays out of the
// deployment's build output. The Blob host is already in the CSP connect-src
// for the shards. See scripts/stage-geo.mjs and scripts/upload-geo.mjs.
const GEO_BASE = (process.env.NEXT_PUBLIC_GEO_BASE ?? "/geo").replace(/\/$/, "");
const geoUrl = (name: string) => `${GEO_BASE}/${name}`;

/** Cache across mounts/regions so panning between pages never refetches. */
const cache = new Map<string, Promise<unknown>>();
function load<T>(name: string): Promise<T> {
  let p = cache.get(name) as Promise<T> | undefined;
  if (!p) {
    p = fetch(geoUrl(name)).then((r) => (r.ok ? r.json() : Promise.reject(r.status)));
    cache.set(name, p);
  }
  return p;
}

/** One SVG path string for a set of polylines. */
function linePath(lines: Ring[], project: Project): string {
  let d = "";
  for (const line of lines) {
    for (let i = 0; i < line.length; i++) {
      const [x, y] = project(line[i][0], line[i][1]);
      d += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    }
  }
  return d;
}

/** One SVG path string for filled polygons (rings incl. holes, even-odd). */
function fillPath(polys: Ring[][], project: Project): string {
  let d = "";
  for (const poly of polys) {
    for (const ring of poly) {
      for (let i = 0; i < ring.length; i++) {
        const [x, y] = project(ring[i][0], ring[i][1]);
        d += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
      }
      d += "Z";
    }
  }
  return d;
}

type Props = {
  project: Project;
  /** Data region, e.g. "us", "states/tx", "metros/dfw". Counties load off "us". */
  region: string;
  zoom: number;
  /** viewBox units per label glyph, matched to the HexMap's metro labels. */
  labelPx: number;
  metros: { name: string; lon: number; lat: number }[];
  left: number;
  right: number;
  children: ReactNode;
};

export function GeoLayer({ project, region, zoom, labelPx, metros, left, right, children }: Props) {
  const [nation, setNation] = useState<Nation | null>(null);
  const [states, setStates] = useState<States | null>(null);
  const [counties, setCounties] = useState<Counties | null>(null);
  const detail = region !== "us";

  useEffect(() => {
    let live = true;
    load<Nation>("us-nation.json").then((d) => live && setNation(d)).catch(() => {});
    load<States>("us-states.json").then((d) => live && setStates(d)).catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (!detail) return;
    let live = true;
    load<Counties>("us-counties.json").then((d) => live && setCounties(d)).catch(() => {});
    return () => {
      live = false;
    };
  }, [detail]);

  const land = useMemo(() => (nation ? fillPath(nation.polys, project) : ""), [nation, project]);
  const stateLines = useMemo(() => (states ? linePath(states.lines, project) : ""), [states, project]);
  const countyLines = useMemo(() => (counties ? linePath(counties.lines, project) : ""), [counties, project]);
  const countyMajor = useMemo(() => (counties ? linePath(counties.major, project) : ""), [counties, project]);

  const labels = useMemo(() => {
    const cities = metros.filter(city => detail || zoom >= 1.8 || /^(Seattle|Los Angeles|Denver|Dallas|Chicago|Atlanta|New York)/.test(city.name));
    const candidates = [
      ...cities.map(city => ({ ...city, text: city.name, size: labelPx })),
      ...(!detail && zoom >= 1.8 ? states?.labels ?? [] : []).map(state => ({
        ...state, text: state.a, size: labelPx * 11 / 12,
      })),
    ];
    // Reserve a padded box for each label, in projection units. Cities get
    // first choice; state abbreviations fill the remaining space on zoom.
    const placed: { text: string; x: number; y: number; size: number; halfWidth: number }[] = [];
    for (const { lon, lat, text, size } of candidates) {
      const [center, y] = project(lon, lat);
      const halfWidth = size * (text.length * 0.38 + 0.35);
      // In regional views keep the full name inside the edge nearest its city.
      const x = detail && center >= left && center <= right && halfWidth * 2 < right - left
        ? Math.max(left + halfWidth, Math.min(right - halfWidth, center))
        : center;
      if (placed.some(other => Math.abs(y - other.y) < labelPx * 1.35 &&
        Math.abs(x - other.x) < halfWidth + other.halfWidth)) continue;
      placed.push({ text, x, y, size, halfWidth });
    }
    return placed;
  }, [metros, states, detail, zoom, labelPx, project, left, right]);

  // Strokes are in viewBox units; divide by zoom to hold a steady on-screen weight.
  const w = (px: number) => px / zoom;

  return (
    <>
      <g aria-hidden="true" style={{ pointerEvents: "none" }}>
        {land && <path d={land} fill="var(--sos-e1)" fillRule="evenodd" stroke="none" />}
        {detail && countyLines && (
          <path d={countyLines} fill="none" stroke="var(--sos-line-soft)" strokeWidth={w(0.4)} strokeOpacity={0.7} />
        )}
        {detail
          ? countyMajor && <path d={countyMajor} fill="none" stroke="var(--sos-line)" strokeWidth={w(0.8)} />
          : stateLines && <path d={stateLines} fill="none" stroke="var(--sos-line)" strokeWidth={w(0.7)} strokeOpacity={0.9} />}
      </g>
      {children}
      <g aria-hidden="true" pointerEvents="none" textAnchor="middle" dominantBaseline="central"
        fontFamily="var(--sos-mono)" fill="var(--sos-text-hi)"
        stroke="var(--sos-e0)" strokeWidth={labelPx / 4} strokeLinejoin="round"
        style={{ textTransform: "uppercase", paintOrder: "stroke" }}>
        {labels.map(({ text, x, y, size }) => (
          <text key={text} x={x} y={y} fontSize={size} letterSpacing={size * 0.08}>{text}</text>
        ))}
      </g>
    </>
  );
}
