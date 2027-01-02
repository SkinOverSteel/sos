/**
 * Near Me: the metabolic-infrastructure map. Data model + ranking.
 *
 * Everything the pages read comes from JSON exported by /etl (businesses and
 * buildings only, never residents). The app never calls the upstream APIs; a
 * deploy depends only on the committed dataset. See docs/near-me/methodology.md.
 *
 * Small summaries (meta, metros, states) are bundled; the cities table lives in
 * nearme-cities.ts so client components importing this module never ship it. The big tables
 * (POIs per state, zip centroids) live under /public/data/nearme locally and
 * in Vercel Blob in production (see nearme-data.ts), fetched on demand: by
 * the browser on /near-me, by the build on the city pages (nearme-server.ts).
 */
import metros from "@/data/nearme/metros.json";
import states from "@/data/nearme/states.json";
import meta from "@/data/nearme/meta.json";
import { dataUrl } from "@/lib/nearme-data";

export type Kind = "trt" | "glp1" | "pharmacy" | "gym";

export const KINDS: Kind[] = ["trt", "glp1", "pharmacy", "gym"];

export const KIND_LABELS: Record<Kind, string> = {
  trt: "Testosterone therapy clinics",
  glp1: "GLP-1 prescribers",
  pharmacy: "Compounding pharmacies",
  gym: "Serious gyms",
};

export const KIND_SHORT: Record<Kind, string> = {
  trt: "TRT clinic",
  glp1: "GLP-1 prescriber",
  pharmacy: "Compounding pharmacy",
  gym: "Gym",
};

/** Per-kind price context shown when a listing has fewer than 3 member reports.
 *  Published ranges, attributed; a member range always replaces these. */
export const PUBLISHED_PRICE: Record<Kind, { low: number; high: number; unit: string; source: string; href: string }> = {
  trt: { low: 20, high: 133, unit: "/mo membership, before labs", source: "What it costs (SOS, 2026 cash listings)", href: "/learn/what-it-costs" },
  glp1: { low: 199, high: 1349, unit: "/mo, compounded to brand cash price", source: "What it costs (SOS, 2026 cash listings)", href: "/learn/what-it-costs" },
  pharmacy: { low: 25, high: 80, unit: "/mo compounded testosterone cypionate", source: "What it costs (SOS, 2026 cash listings)", href: "/learn/what-it-costs" },
  gym: { low: 100, high: 250, unit: "/mo CrossFit or barbell-club membership", source: "Member reports (2026)", href: "/near-me/methodology" },
};

export type Poi = {
  id: string;
  k: Kind;
  n: string; // name
  a: string; // street address
  c: string; // city
  st: string; // state code
  z: string; // zip
  lat: number;
  lon: number;
  s: string; // source
  cf: number; // confidence 0..1
  t: string[]; // tags
  h: string; // h3 r7
  m: string | null; // metro slug
  pr?: { low: number; high: number; n: number };
};

export type City = {
  city: string;
  state: string;
  slug: string;
  counts: Partial<Record<Kind, number>>;
  /** Distinct practices listed by name, after merging duplicate records. */
  named: Partial<Record<Kind, number>>;
  total: number;
  mii: number;
  pages: ("trt" | "glp1")[];
};

export type Metro = {
  slug: string;
  name: string;
  states: string[];
  bbox: { south: number; west: number; north: number; east: number };
  counts: Partial<Record<Kind, number>>;
  total: number;
  mii_us: number;
};

export type StateSummary = {
  state: string;
  name: string;
  slug: string;
  counts: Partial<Record<Kind, number>>;
  total: number;
  mii_us: number;
  metros: string[];
};

export const METROS = metros as Metro[];
export const STATES = states as StateSummary[];
export const META = meta as {
  built: string;
  region: string;
  counts: Record<Kind, number>;
  geocoded: number;
  sources: string[];
  weights: Record<Kind, number>;
  states: number;
  metros: number;
  cities_with_pages: Record<string, number>;
  hexes: Record<string, number>;
  priced_pois: number;
};

export const SOURCE_LABELS: Record<string, string> = {
  npi: "NPI registry",
  open_payments: "CMS Open Payments",
  tsbp: "Texas State Board of Pharmacy",
  fda_503b: "FDA 503B registry",
  osm: "OpenStreetMap",
  google_places: "Google Places",
  seed: "Editorial",
};

export function sourceLabel(s: string): string {
  if (s.startsWith("board:")) return `${s.slice(6).toUpperCase()} board of pharmacy`;
  return SOURCE_LABELS[s] ?? s;
}

export function metroBySlug(slug: string): Metro | undefined {
  return METROS.find((m) => m.slug === slug);
}

export function stateByCode(code: string): StateSummary | undefined {
  return STATES.find((s) => s.state === code.toUpperCase());
}

export function metroFor(lat: number, lon: number): Metro | undefined {
  return METROS.find((m) => lat >= m.bbox.south && lat <= m.bbox.north && lon >= m.bbox.west && lon <= m.bbox.east);
}

/** Great-circle distance in miles. */
export function miles(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const R = 3958.8;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLon = toRad(bLon - aLon);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export type Ranked = Poi & { miles: number };

/**
 * Nearest listings of one kind from a candidate pool. Distance is the primary
 * sort; confidence breaks ties within a mile so a verified clinic outranks a
 * keyword-only hit next door. Nothing commercial enters the sort.
 */
export function nearest(pool: Poi[], lat: number, lon: number, kind: Kind, limit = 8, maxMiles = 25): Ranked[] {
  return pool
    .filter((p) => p.k === kind)
    .map((p) => ({ ...p, miles: miles(lat, lon, p.lat, p.lon) }))
    .filter((p) => p.miles <= maxMiles)
    .sort((a, b) => Math.round(a.miles) - Math.round(b.miles) || b.cf - a.cf || a.miles - b.miles)
    .slice(0, limit);
}

export function priceLabel(p: Poi): { text: string; member: boolean } {
  if (p.pr && p.pr.n >= 3) return { text: `$${p.pr.low}–$${p.pr.high}/mo · ${p.pr.n} reports`, member: true };
  const d = PUBLISHED_PRICE[p.k];
  return { text: `$${d.low}–$${d.high}${d.unit}`, member: false };
}

/** Index bands, for legends and copy. Instrument voice: a reading, not a grade. */
export function miiBand(mii: number): string {
  if (mii >= 75) return "dense";
  if (mii >= 50) return "served";
  if (mii >= 25) return "thin";
  return "sparse";
}

/** Spelled-out density for city summary bands: "thin — 48 of 100". */
export function densityBandLabel(mii: number): string {
  return `${miiBand(mii)} — ${mii} of 100`;
}

/**
 * Neutral fill opacity for an index value, quantised to the four bands above so
 * the map reads as banded instrumentation and every legend swatch is exactly
 * the colour the map paints. Near-empty cells return 0 so the land shows
 * through instead of a tinted haze. Single source of truth for map + legend.
 */
export function miiOpacity(mii: number): number {
  if (mii >= 75) return 0.97;
  if (mii >= 50) return 0.76;
  if (mii >= 25) return 0.57;
  if (mii >= 5) return 0.43;
  return 0;
}

export function confidenceLabel(cf: number): string {
  if (cf >= 0.85) return "strong match";
  if (cf >= 0.6) return "specialty match";
  return "keyword match";
}

export function locationLabel(p: Poi): string {
  const bits: string[] = [];
  if (p.t.includes("npi-name")) bits.push("name from NPI registry");
  if (p.t.includes("multi-tenant")) bits.push("multi-tenant building");
  if (p.t.includes("zip-centroid")) bits.push("ZIP-level location");
  if (p.t.includes("city-level")) bits.push("city-level location");
  return bits.join(" · ");
}

/** Registry names arrive upper-case; render them as a human would write them. */
export function titleCase(s: string): string {
  return s
    .toLowerCase()
    .replace(/(^|[^a-z'])([a-z])/g, (_, pre, c) => pre + c.toUpperCase())
    .replace(/\b([A-Z])'([a-z])/g, (_, a, b) => `${a}'${b.toUpperCase()}`) // O'Brien, D'Angelo; not Women's
    .replace(/\b(Pllc|Llc|Pa|Md|Do|Pc|Inc|Ste|Nw|Ne|Sw|Se|Fm|Ii|Iii|Dba)\b/g, (m) => m.toUpperCase())
    .replace(/\bGlp-1\b/g, "GLP-1")
    .replace(/\bTrt\b/g, "TRT")
    .replace(/\bCrossfit\b/g, "CrossFit");
}

/** One render-time cleanup. The dataset on disk is left alone. */
export type NormalizationChange = {
  field: "name" | "address";
  before: string;
  after: string;
  reason: string;
};

const CREDENTIAL_AFTER_STRAY = /^(MD|DO|NP|DDS|DMD)$/i;

const ADDRESS_FIXES: { source: string; replacement: string; reason: string }[] = [
  { source: "\\bBLVE\\b", replacement: "BLVD", reason: "Blve → Blvd" },
  { source: "\\bSTEET\\b", replacement: "STREET", reason: "Steet → Street" },
  { source: "\\bHIGHWY\\b", replacement: "HIGHWAY", reason: "Highwy → Highway" },
  { source: "\\bAVENU\\b", replacement: "AVENUE", reason: "Avenu → Avenue" },
  { source: "\\bPKW\\b", replacement: "PKWY", reason: "Pkw → Pkwy" },
];

function bareToken(token: string): string {
  return token.replace(/^[^\w]+|[^\w]+$/g, "");
}

/**
 * Drop a bare integer that sits between a name token and a credential
 * ("RINAL PATEL 30 MD PA" → "RINAL PATEL MD PA"). Numbered business names
 * ("HIGHWAY 30 FAMILY…", "DISTRICT NO 1") stay intact.
 */
export function normalizeListingName(name: string): { value: string; changes: NormalizationChange[] } {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const kept: string[] = [];
  const changes: NormalizationChange[] = [];
  for (let i = 0; i < parts.length; i++) {
    const core = bareToken(parts[i]!);
    const next = i + 1 < parts.length ? bareToken(parts[i + 1]!) : "";
    const stray =
      i > 0 &&
      i < parts.length - 1 &&
      /^\d+$/.test(core) &&
      CREDENTIAL_AFTER_STRAY.test(next);
    if (stray) {
      changes.push({
        field: "name",
        before: name,
        after: "",
        reason: `dropped stray token "${parts[i]}" before ${next.toUpperCase()}`,
      });
      continue;
    }
    kept.push(parts[i]!);
  }
  let value = kept.join(" ");
  value = applyAddressFixes(value, name, changes, "name");
  for (const change of changes) {
    if (change.field === "name") change.after = value;
  }
  return { value, changes };
}

/** Fix obvious street-suffix typos in a registry address. */
export function normalizeListingAddress(address: string): { value: string; changes: NormalizationChange[] } {
  const changes: NormalizationChange[] = [];
  const value = applyAddressFixes(address, address, changes, "address");
  return { value, changes };
}

function applyAddressFixes(
  input: string,
  before: string,
  changes: NormalizationChange[],
  field: "name" | "address",
): string {
  let value = input;
  for (const fix of ADDRESS_FIXES) {
    const pattern = new RegExp(fix.source, "gi");
    if (!pattern.test(value)) continue;
    value = value.replace(new RegExp(fix.source, "gi"), fix.replacement);
    changes.push({ field, before, after: value, reason: fix.reason });
  }
  return value;
}

/** Display name after source-artifact cleanup. */
export function displayListingName(name: string): string {
  return titleCase(normalizeListingName(name).value);
}

/** Display address after source-artifact cleanup. */
export function displayListingAddress(address: string): string {
  return titleCase(normalizeListingAddress(address).value);
}

/**
 * Dedupe key for organization names on city listing pages. Case-folds, strips
 * punctuation (so "PA" / "P.A." collapse), and collapses whitespace. Display
 * still goes through titleCase — this is matching only.
 */
export function normalizeOrgName(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, " and ")
    // Drop periods first so "P.A." and "PA" share a key.
    .replace(/\./g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** One named clinic after collapsing rows that share a normalizeOrgName key. */
export type OrgGroup = {
  key: string;
  /** Highest-confidence row; drives source / confidence / price line. */
  primary: Poi;
  /** Distinct locations under this org, primary first, then by zip then address. */
  locations: Poi[];
};

/**
 * ETL placeholder when an NPI record has a specialty and an address but no
 * business name: "Urology practice", "GLP-1 prescribing practice".
 */
export function isSpecialtyOnlyName(name: string): boolean {
  return name.toLowerCase().endsWith(" practice");
}

/** Specialty-only rows that share a specialty label and a zip. */
export type SpecialtyZipGroup = {
  key: string;
  /** Registry placeholder name, e.g. "Urology practice". */
  specialty: string;
  zip: string;
  rows: Poi[];
};

/**
 * Bucket specialty-only POIs by specialty + zip. Callers should already have
 * filtered to `isSpecialtyOnlyName` rows. Empty zips share one bucket per
 * specialty so a missing zip does not drop the row.
 */
export function groupSpecialtyOnlyByZip(pois: Poi[]): SpecialtyZipGroup[] {
  const buckets = new Map<string, Poi[]>();
  for (const p of pois) {
    const zip = p.z.trim();
    const key = `${p.n.toLowerCase()}|${zip}`;
    const list = buckets.get(key);
    if (list) list.push(p);
    else buckets.set(key, [p]);
  }

  const groups: SpecialtyZipGroup[] = [];
  for (const [key, rows] of buckets) {
    const sorted = rows.slice().sort((a, b) => b.cf - a.cf || a.a.localeCompare(b.a) || a.id.localeCompare(b.id));
    groups.push({
      key,
      specialty: sorted[0]!.n,
      zip: sorted[0]!.z.trim(),
      rows: sorted,
    });
  }

  return groups.sort(
    (a, b) => a.specialty.localeCompare(b.specialty) || a.zip.localeCompare(b.zip),
  );
}

/**
 * Collapse POIs that share a normalized org name into one group that lists
 * every address. Specialty-only ("… practice") rows should be filtered out
 * before calling — they are not organizations.
 */
export function groupPoisByOrg(pois: Poi[]): OrgGroup[] {
  const buckets = new Map<string, Poi[]>();
  for (const p of pois) {
    const key = normalizeOrgName(p.n);
    const list = buckets.get(key);
    if (list) list.push(p);
    else buckets.set(key, [p]);
  }

  const groups: OrgGroup[] = [];
  for (const [key, rows] of buckets) {
    const sorted = rows.slice().sort((a, b) => b.cf - a.cf || a.z.localeCompare(b.z) || a.a.localeCompare(b.a));
    const seenAddr = new Set<string>();
    const locations: Poi[] = [];
    for (const row of sorted) {
      const addrKey = `${row.a.toLowerCase()}|${row.z}`;
      if (seenAddr.has(addrKey)) continue;
      seenAddr.add(addrKey);
      locations.push(row);
    }
    groups.push({ key, primary: locations[0]!, locations });
  }

  return groups.sort(
    (a, b) => b.primary.cf - a.primary.cf || a.primary.n.localeCompare(b.primary.n),
  );
}

/**
 * Named clinic count after org dedupe, plus specialty-only rows. Title and
 * header copy use these so duplicates and unnamed NPI records are not
 * counted as clinics.
 */
export function cityListingCounts(pois: Poi[]): { clinics: number; specialists: number } {
  const named = pois.filter((p) => !isSpecialtyOnlyName(p.n));
  return {
    clinics: groupPoisByOrg(named).length,
    specialists: pois.length - named.length,
  };
}

/** Named clinic rows shown on one city-list page. */
export const CITY_LIST_PAGE_SIZE = 25;

/**
 * Parse `?page=` for a city listing. Missing means page 1. Anything that is
 * not a plain integer ≥ 1 is rejected so a crawler never lands on a made-up page.
 */
export function parseCityListPage(raw: string | string[] | undefined): number | null {
  if (raw == null || raw === "") return 1;
  if (Array.isArray(raw)) return null;
  if (!/^[1-9]\d*$/.test(raw)) return null;
  return Number(raw);
}

export function cityListPageCount(namedRows: number, pageSize = CITY_LIST_PAGE_SIZE): number {
  return Math.max(1, Math.ceil(namedRows / pageSize));
}

/** Page 1 is the bare city URL. Later pages are `?page=N`. */
export function cityListPageHref(path: string, page: number): string {
  return page <= 1 ? path : `${path}?page=${page}`;
}

export function sliceCityListPage<T>(rows: T[], page: number, pageSize = CITY_LIST_PAGE_SIZE): T[] {
  const start = (page - 1) * pageSize;
  return rows.slice(start, start + pageSize);
}

export type CityFaq = { q: string; a: string };

function topCount(values: string[]): { value: string; n: number } | null {
  const counts = new Map<string, number>();
  for (const value of values) {
    if (!value) continue;
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  let best: { value: string; n: number } | null = null;
  for (const [value, n] of counts) {
    if (!best || n > best.n || (n === best.n && value.localeCompare(best.value) < 0)) best = { value, n };
  }
  return best;
}

/**
 * Three questions whose answers come from this city's listings and density
 * score. City and state are in each question so two cities cannot share a set
 * just because they happen to share a specialty or a median comparison.
 */
export function citySpecificFaq(opts: {
  kind: "trt" | "glp1";
  city: string;
  state: string;
  mii: number;
  medianMii: number;
  pois: Poi[];
}): CityFaq[] {
  const place = `${opts.city}, ${opts.state}`;
  const noun = opts.kind === "trt" ? "testosterone therapy" : "GLP-1";
  const specialtyRows = opts.pois.filter((p) => isSpecialtyOnlyName(p.n));
  const topSpecialty = topCount(specialtyRows.map((p) => p.n));
  const topZip = topCount(opts.pois.map((p) => p.z.trim()));
  const side = opts.mii > opts.medianMii ? "above" : opts.mii < opts.medianMii ? "below" : "at";
  const medianText = Number.isInteger(opts.medianMii) ? String(opts.medianMii) : opts.medianMii.toFixed(1);

  const specialtyQ = `Which specialty shows up most among unnamed listings in ${place}?`;
  const specialtyA = topSpecialty
    ? `${titleCase(topSpecialty.value)} is the most common unnamed specialty in ${place}, on ${topSpecialty.n} of ${specialtyRows.length} specialty-only records.`
    : `${place} has no unnamed specialty-only records in this listing. Named clinics are shown by business name instead.`;

  const zipQ = `Which ${place} ZIP code has the most ${noun} listings?`;
  const zipA = topZip
    ? `${topZip.value} has the most, with ${topZip.n} of ${opts.pois.length} listings in ${place}.`
    : `No ZIP code is recorded for listings in ${place}.`;

  const densityQ = `Is ${place} above or below the national median density?`;
  const densityA =
    side === "at"
      ? `${place} is at the national median. Its Metabolic Infrastructure Index is ${opts.mii} of 100, and the median across cities in this dataset is ${medianText}.`
      : `${place} is ${side} the national median. Its Metabolic Infrastructure Index is ${opts.mii} of 100; the median across cities in this dataset is ${medianText}.`;

  return [
    { q: specialtyQ, a: specialtyA },
    { q: zipQ, a: zipA },
    { q: densityQ, a: densityA },
  ];
}

/**
 * Meta description for a city listing page. Numbers come from the same
 * cities.json row the page's density FAQ quotes, so the snippet never
 * disagrees with the page. Falls back to shorter tails to stay within 160.
 */
export function cityListingDescription(o: {
  label: string; city: string; state: string; mii: number; medianMii: number; page?: number;
}): string {
  const side = o.mii > o.medianMii ? "above" : o.mii < o.medianMii ? "below" : "at";
  const head = `${o.label} in ${o.city}, ${o.state} from public registries, ${side} the national median for access (index ${o.mii}/100).`;
  const pageBit = o.page && o.page > 1 ? ` Page ${o.page}.` : "";
  const tails = [" Confirm services and fees before you book.", " Confirm fees before you book.", ""];
  const tail = tails.find((t) => (head + t + pageBit).length <= 160) ?? "";
  return head + tail + pageBit;
}

/** "93 clinics listed, 160 specialist practices" */
export function honestListingCount(clinics: number, specialists: number): string {
  const clinicWord = clinics === 1 ? "clinic" : "clinics";
  const head = `${clinics} ${clinicWord} listed`;
  if (specialists <= 0) return head;
  const specWord = specialists === 1 ? "practice" : "practices";
  return `${head}, ${specialists} specialist ${specWord}`;
}

// ---- client-side data access (browser only) --------------------------------

export type ZipHit = { zip: string; lat: number; lon: number; city: string; state: string };

/** Resolve a zip from the sharded table (zips/<zip3>.json in the data store). */
export async function fetchZip(zip: string): Promise<ZipHit | null> {
  const z = zip.trim();
  if (!/^\d{5}$/.test(z)) return null;
  const r = await fetch(dataUrl(`zips/${z.slice(0, 3)}.json`));
  if (r.status !== 200) throw new Error("ZIP data unavailable");
  const hit: unknown = (await r.json())?.[z];
  if (!hit) return null;
  if (!Array.isArray(hit) || !Number.isFinite(hit[0]) || Math.abs(hit[0]) > 90 ||
      !Number.isFinite(hit[1]) || Math.abs(hit[1]) > 180 || typeof hit[2] !== "string" ||
      typeof hit[3] !== "string" || !stateByCode(hit[3])) throw new Error("Invalid ZIP record");
  return { zip: z, lat: hit[0], lon: hit[1], city: hit[2], state: hit[3].toUpperCase() };
}

/** Reject unusable data before it reaches the list, map or session cache. */
export function parseStatePois(rows: unknown, state: string): Poi[] {
  if (!Array.isArray(rows) || rows.some(row =>
    !row?.id || row.st !== state || !KINDS.includes(row.k) ||
    !Number.isFinite(row.lat) || Math.abs(row.lat) > 90 ||
    !Number.isFinite(row.lon) || Math.abs(row.lon) > 180 ||
    !Number.isFinite(row.cf) || !Array.isArray(row.t) ||
    [row.n, row.a, row.z, row.c, row.s].some(value => typeof value !== "string")
  )) throw new Error("Invalid location data");
  return rows;
}

const poiCache = new Map<string, Promise<Poi[]>>();

/** POIs for one state, cached for the session. */
export function fetchStatePois(state: string): Promise<Poi[]> {
  const st = state.toUpperCase();
  let p = poiCache.get(st);
  if (!p) {
    p = fetch(dataUrl(`pois/${st}.json`)).then(async (r) => {
      if (r.status !== 200) throw new Error("Location data unavailable");
      return parseStatePois(await r.json(), st);
    }).catch(error => {
      poiCache.delete(st);
      throw error;
    });
    poiCache.set(st, p);
  }
  return p;
}

/** Candidate pool around a point: its state plus any metro's other states. */
export async function fetchPoolFor(hit: ZipHit): Promise<Poi[]> {
  const m = metroFor(hit.lat, hit.lon);
  const codes = new Set([hit.state, ...(m?.states ?? [])]);
  const lists = await Promise.all([...codes].map(fetchStatePois));
  return lists.flat();
}
