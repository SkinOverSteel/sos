"use client";

import { VisitPrepLinks } from "@/components/VisitPrepLinks";
import { ReadyForm } from "@/components/ReadyForm";
import { Icon } from "@/components/graphics/Icon";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { HexMap } from "@/components/nearme/HexMapLazy";
import { US_VIEW, type Bbox } from "@/components/nearme/view";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { ListingReport } from "@/components/nearme/SubmitReport";
import {
  KINDS,
  META,
  KIND_LABELS,
  METROS,
  PUBLISHED_PRICE,
  confidenceLabel,
  fetchPoolFor,
  fetchZip,
  locationLabel,
  metroFor,
  nearest,
  priceLabel,
  sourceLabel,
  titleCase,
  type Kind,
  type Ranked,
  type Poi,
  type ZipHit,
} from "@/lib/nearme";

/** Short metro names for the national HexMap (same set /map used to pass). */
const METRO_LABELS = METROS.map((m) => ({
  name: m.name.split("–")[0].split(",")[0].replace(/ Bay Area$| Bay$/, ""),
  lat: (m.bbox.south + m.bbox.north) / 2,
  lon: (m.bbox.west + m.bbox.east) / 2,
}));

/**
 * /near-me: any US zip -> the four listing types nearest to it, ranked by
 * distance, with a price range per listing (member reports once there are
 * three, the published range until then). The zip resolves against a sharded
 * public table and the candidate pool is the zip's state (plus a metro's other
 * states at a border); nothing about the member is sent anywhere. The URL
 * hash keeps the zip so a result can be shared.
 */

function replaceZip(zip: string) {
  const url = new URL(window.location.href);
  url.searchParams.delete("zip");
  if (zip || url.hash.startsWith("#zip=")) url.hash = zip ? "zip=" + zip : "";
  if (url.href !== window.location.href) window.history.replaceState(null, "", url);
}

export function NearMeTool() {
  const request = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const [zip, setZip] = useState("");
  const [hit, setHit] = useState<ZipHit | null>(null);
  const [pool, setPool] = useState<Poi[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  function edit(value: string) {
    request.current++;
    setZip(value);
    setHit(null);
    setPool([]);
    setErr("");
    setBusy(false);
    replaceZip("");
  }

  async function run(z: string) {
    const id = ++request.current;
    setHit(null);
    setPool([]);
    if (!/^\d{5}$/.test(z)) {
      input.current?.focus();
      setErr("Enter a 5-digit ZIP code.");
      return;
    }
    setZip(z);
    setBusy(true);
    setErr("");
    replaceZip(z); // Before the lookup, so a refresh while it loads keeps the ZIP.
    try {
      const h = await fetchZip(z);
      if (request.current !== id) return;
      if (!h) {
        replaceZip("");
        setErr("We couldn’t look up that ZIP code. Check the number or try again later.");
        return;
      }
      const p = await fetchPoolFor(h);
      if (request.current !== id) return;
      setHit(h);
      setPool(p);
    } catch {
      if (request.current === id) setErr("Couldn’t load the dataset. Try again.");
    } finally {
      if (request.current === id) setBusy(false);
    }
  }

  // A shared fragment wins over a stale legacy query. Only accept an
  // exact five-digit ZIP and remove the old query from the address bar.
  useEffect(() => {
    const atMount = request.current;
    const id = requestAnimationFrame(() => {
      if (request.current !== atMount) return;
      const url = new URL(window.location.href);
      const initial = new URLSearchParams(url.hash.slice(1)).get("zip") ?? url.searchParams.get("zip");
      if (initial !== null) {
        if (/^\d{5}$/.test(initial)) {
          setZip(initial);
          run(initial);
        } else {
          replaceZip("");
          setErr("Enter a 5-digit ZIP code.");
        }
      } else if (url.hash === "#nm-zip") {
        input.current?.focus();
      }
    });
    return () => {
      cancelAnimationFrame(id);
      request.current++;
    };
  }, []);

  const groups = useMemo(() => hit ? KINDS.map(kind => ({
    kind, list: nearest(pool, hit.lat, hit.lon, kind),
  })) : [], [hit, pool]);

  const metro = hit ? metroFor(hit.lat, hit.lon) : undefined;
  const region = metro ? `metros/${metro.slug}` : hit ? `states/${hit.state.toLowerCase()}` : "us";
  const resolutions = metro ? [7, 8, 9] : hit ? [6, 7] : [4, 5];
  const bbox = useMemo(() => metro ? metro.bbox : hit ? stateBox(hit) : US_VIEW, [metro, hit]);

  return (
    <div>
      <ReadyForm
        onSubmit={(e) => {
          e.preventDefault();
          run(zip.trim());
        }}
        noValidate
        className="care-lookup"
      >
        <div>
          <label className="sos-label" htmlFor="nm-zip">US ZIP code</label>
          <input
            ref={input}
            id="nm-zip"
            className="sos-field"
            inputMode="numeric"
            enterKeyHint="search"
            aria-invalid={err && !/^\d{5}$/.test(zip.trim()) ? true : undefined}
            aria-describedby={err ? "zip-help zip-error" : "zip-help"}
            placeholder="75201"
            autoComplete="postal-code"
            value={zip}
            onChange={(e) => edit(e.target.value)}
          />
        </div>
        <button type="submit" className="sos-btn sos-btn--primary" disabled={busy} style={{ border: 0, cursor: "pointer" }}>
          {busy ? "Loading" : "Find"}
        </button>
        <p className="sos-note" id="zip-help">Enter five digits. Distances start at the center of your ZIP code. Searching adds the ZIP code to this page’s address.</p>
        {(zip || busy || err) && <div className="care-actions">
          {hit && <button type="button" onClick={() => {
            results.current?.focus({preventScroll:true});
            results.current?.scrollIntoView({block:"start"});
          }}>Skip map to listings ↓</button>}
          <button type="button" onClick={() => {
            edit("");
            input.current?.focus();
          }}>Clear search</button>
          {hit && <span>The link includes ZIP {hit.zip}.</span>}
        </div>}
        {err && (
          <ErrorState tone="signal" className="sos-note">
            <span id="zip-error">{err}</span>
          </ErrorState>
        )}
      </ReadyForm>

      {hit && (
        <nav className="care-jumps" aria-label="Listings by category">
          {groups.map(({ kind, list }) => (
            <button type="button" key={kind} onClick={() => {
              const heading = document.getElementById("near-" + kind);
              heading?.focus({ preventScroll: true });
              heading?.scrollIntoView({ block: "start" });
            }}>
              {KIND_LABELS[kind]} <span>{list.length} shown</span>
            </button>
          ))}
        </nav>
      )}

      <HexMap
        showLegend
        key={region + (hit && !metro ? hit.zip : "")}
        region={region}
        resolutions={resolutions}
        bbox={bbox}
        labels={hit ? undefined : METRO_LABELS}
        focus={hit ? { lat: hit.lat, lon: hit.lon } : null}
        height={360}
        initialZoom={hit ? (metro ? 3 : 2) : 1}
        national={!metro}
      />

      {hit && (
        <div ref={results} tabIndex={-1} className="care-results" style={{ marginTop: 28 }}>
          <p role="status" className="sos-kicker" style={{ marginBottom: 18 }}>
            Near {hit.zip} · <b>{hit.city}, {hit.state}</b>{metro ? ` · ${metro.name}` : ""} · within 25 mi
          </p>
          <p className="sos-note" style={{marginBottom:18}}>
            Registry dataset dated <time dateTime={META.built}>{META.built}</time>. Prices use published ranges until three members report what they paid. Confirm services and fees directly with the location.
          </p>
          {groups.map(({ kind, list }) => (
            <KindList key={kind} kind={kind} list={list} inMetro={!!metro} />
          ))}
          <p className="sos-note" style={{ marginTop: 24 }}>
            Listings are businesses from public registries (NPI, CMS Open Payments, FDA and state
            pharmacy licensing, OpenStreetMap), matched by specialty or name. We have not reviewed them. See{" "}
            <Link prefetch={false} href="/near-me/methodology">how the map is built</Link>.
          </p>
        </div>
      )}

      <VisitPrepLinks />
    </div>
  );
}

function stateBox(h: ZipHit): Bbox {
  // A ~3° window around the zip: enough to show the state layer's context.
  return { south: h.lat - 1.5, north: h.lat + 1.5, west: h.lon - 2, east: h.lon + 2 };
}

/** Where the directory scores the same kind of care. It has no GLP-1 or gym section. */
const SCORED: Partial<Record<Kind, { href: string; label: string }>> = {
  trt: { href: "/directory#telemedicine", label: "Prefer video? See telemedicine we score" },
  pharmacy: { href: "/directory#pharmacy", label: "Filling by mail? See pharmacies we score" },
};

const categoryPaths: Record<Kind, string> = {
  trt: "M8 3h8v4H8zM9 7v2l-2 2v8a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-8l-2-2V7M8 14h8",
  glp1: "m4 20 3-6L17 4l3 3L10 17zM14 7l3 3",
  pharmacy: "M9 3h6v6h6v6h-6v6H9v-6H3V9h6z",
  gym: "M3 8v8m4-11v14m0-7h10m0-7v14m4-11v8",
};

function KindList({ kind, list, inMetro }: { kind: Kind; list: Ranked[]; inMetro: boolean }) {
  const pub = PUBLISHED_PRICE[kind];
  return (
    <section style={{ marginBottom: 30 }}>
      <h2 id={"near-" + kind} tabIndex={-1} className="sos-h2" style={{ marginBottom: 4 }}><Icon className="category-mark"><path d={categoryPaths[kind]} /></Icon>{KIND_LABELS[kind]}</h2>
      <p className="sos-note" style={{ marginBottom: 12 }}>
        Published range ${pub.low}–${pub.high}{pub.unit} · <Link prefetch={false} href={pub.href}>{pub.source}</Link>
        {SCORED[kind] && <> · <Link prefetch={false} href={SCORED[kind].href}>{SCORED[kind].label}</Link></>}
      </p>
      {list.length === 0 ? (
        <EmptyState variant="inline">
          <p className="sos-note">
            {kind === "gym" && !inMetro
              ? "The gym layer covers the 20 mapped metros only, so far."
              : "Nothing within 25 miles in the current dataset."}
          </p>
        </EmptyState>
      ) : (
        <ol className="sos-entries">
          {list.map((p, i) => {
            const price = priceLabel(p);
            const loc = locationLabel(p);
            return (
              <li key={p.id} className="sos-row care-listing">
                <span style={{ fontFamily: "var(--sos-mono)", fontSize: 12, color: "var(--sos-text-lo)", paddingTop: 2 }}>{String(i + 1).padStart(2, "0")}</span>
                <div style={{ minWidth: 0 }}>
                  <p className="sos-entry__name" style={{ margin: 0 }}>{titleCase(p.n)}</p>
                  <p className="sos-note" style={{ margin: "2px 0 0" }}>
                    {[p.a && titleCase(p.a), p.c, p.z].filter(Boolean).join(" · ")}{loc ? ` · ${loc}` : ""}
                  </p>
                  <p className="sos-note" style={{ margin: "4px 0 0" }}>
                    {sourceLabel(p.s)} · {confidenceLabel(p.cf)}
                  </p>
                  <p className="sos-note" style={{ margin: "4px 0 0", color: price.member ? "var(--sos-text-md)" : "var(--sos-text-lo)" }}>
                    {price.member ? "Members report " : "Published range · "}
                    {price.text}
                  </p>
                </div>
                <div className="care-distance">
                  <div className="sos-num" style={{ color: "var(--sos-text-hi)", fontSize: 14 }}>{p.miles < 10 ? p.miles.toFixed(1) : Math.round(p.miles)} mi</div>
                </div>
                <ListingReport poi={p} showPrice />
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
