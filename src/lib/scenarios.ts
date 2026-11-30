/**
 * Shareable scenario presets for the calculators.
 *
 * Privacy contract (enforced here, tested in tests/scenarios.test.ts):
 * - The ONLY URL parameter is `scenario=<id>`, and an id is a fixed, editorial
 *   name for a HYPOTHETICAL example. No value (lab number, score, price, zip)
 *   is ever read from or written to a query string, so a shared link can never
 *   carry a member's own data.
 * - Unknown, malformed, or over-long ids fall back to blank inputs (null).
 * - Analytics may receive only a known id (see isKnownScenarioId).
 * - Loading a preset never writes to the Clinician Prep Packet: a hypothetical
 *   is not the member's record. Saving still requires their own explicit action.
 *
 * This file has no imports so Node's test runner can load it directly.
 */

export const SCENARIO_PARAM = "scenario";

export type FreeTScenario = {
  kind: "free-t";
  id: string;
  label: string;
  /** One line on what the example is meant to illustrate. Educational only. */
  teaches: string;
  totalT: string;
  tUnit: "ng/dL" | "nmol/L";
  shbg: string;
  albumin: string;
};

export type CostScenario = {
  kind: "cost";
  id: string;
  label: string;
  teaches: string;
  track: "ed" | "trt";
  drug?: "sildenafil" | "tadalafil-prn" | "tadalafil-daily";
  edChannel?: "retail" | "coupon" | "bundled";
  dosesPerMonth?: string;
  consult?: "insurance" | "selfpay" | "telemed";
  trtChannel?: "retail" | "coupon" | "compounding" | "clinic";
};

export type ScenarioPreset = FreeTScenario | CostScenario;
export type ScenarioKind = ScenarioPreset["kind"];

export const SCENARIOS: Readonly<Record<string, ScenarioPreset>> = Object.freeze({
  "high-shbg-low-free-t": {
    kind: "free-t",
    id: "high-shbg-low-free-t",
    label: "Hypothetical: in-range Total T (520 ng/dL) with high SHBG (68 nmol/L)",
    teaches: "How a high SHBG can leave calculated free T low even when Total T looks fine.",
    totalT: "520",
    tUnit: "ng/dL",
    shbg: "68",
    albumin: "4.3",
  },
  "core-lab-panel": {
    kind: "free-t",
    id: "core-lab-panel",
    label: "Hypothetical: reference example (450 ng/dL, SHBG 35 nmol/L)",
    teaches: "A mid-range example to see how the three inputs move the result.",
    totalT: "450",
    tUnit: "ng/dL",
    shbg: "35",
    albumin: "4.3",
  },
  "low-shbg-context": {
    kind: "free-t",
    id: "low-shbg-context",
    label: "Hypothetical: lower Total T (320 ng/dL) with low SHBG (18 nmol/L)",
    teaches: "Why a low SHBG can keep calculated free T in range despite a lower Total T.",
    totalT: "320",
    tUnit: "ng/dL",
    shbg: "18",
    albumin: "4.3",
  },
  "ed-cash-vs-subscription": {
    kind: "cost",
    id: "ed-cash-vs-subscription",
    label: "Hypothetical: generic sildenafil at pharmacy cash + discount card",
    teaches:
      "The cash-generic side of the comparison. Switch the channel to telehealth-bundled to see the other side.",
    track: "ed",
    drug: "sildenafil",
    edChannel: "coupon",
    dosesPerMonth: "8",
    consult: "selfpay",
  },
  "ed-bundled-clinic": {
    kind: "cost",
    id: "ed-bundled-clinic",
    label: "Hypothetical: generic sildenafil through a telehealth bundle",
    teaches: "The bundled side: per-dose pricing plus a subscription in place of a clinic visit.",
    track: "ed",
    drug: "sildenafil",
    edChannel: "bundled",
    dosesPerMonth: "8",
    consult: "telemed",
  },
  "trt-compounding-vs-clinic": {
    kind: "cost",
    id: "trt-compounding-vs-clinic",
    label: "Hypothetical: prescribed testosterone via compounding pharmacy",
    teaches: "Prescriber-routed compounding; switch the channel to clinic bundle to compare.",
    track: "trt",
    trtChannel: "compounding",
    consult: "selfpay",
  },
} satisfies Record<string, ScenarioPreset>);

const ID_SHAPE = /^[a-z0-9-]{1,48}$/;

/** Normalise a raw param; returns null for anything not shaped like an id. */
function normaliseId(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const key = raw.trim().toLowerCase();
  return ID_SHAPE.test(key) ? key : null;
}

export function isKnownScenarioId(raw: unknown): boolean {
  const key = normaliseId(raw);
  return key !== null && Object.prototype.hasOwnProperty.call(SCENARIOS, key);
}

/** Look up a preset by id. Unknown or malformed → null (blank inputs). */
export function parseScenarioPreset(raw: string | null | undefined): ScenarioPreset | null {
  const key = normaliseId(raw);
  if (key === null || !Object.prototype.hasOwnProperty.call(SCENARIOS, key)) return null;
  return SCENARIOS[key];
}

/**
 * Read the preset for one calculator from a query string. A preset for the
 * other calculator is ignored, not misapplied. Every other parameter is ignored.
 */
export function scenarioFromSearch<K extends ScenarioKind>(
  search: string | URLSearchParams | null | undefined,
  kind: K
): Extract<ScenarioPreset, { kind: K }> | null {
  if (search == null) return null;
  let params: URLSearchParams;
  try {
    params = typeof search === "string" ? new URLSearchParams(search) : search;
  } catch {
    return null;
  }
  // Repeated params are ambiguous: take none rather than guess.
  const all = params.getAll(SCENARIO_PARAM);
  if (all.length !== 1) return null;
  const preset = parseScenarioPreset(all[0]);
  return preset && preset.kind === kind
    ? (preset as Extract<ScenarioPreset, { kind: K }>)
    : null;
}

/** Build a share link. Only ever emits the id; throws on an unknown one so a typo fails at build. */
export function scenarioHref(path: string, id: string): string {
  if (!isKnownScenarioId(id)) throw new Error(`Unknown scenario preset: ${id}`);
  return `${path}?${SCENARIO_PARAM}=${encodeURIComponent(id)}`;
}

/** The current URL with the scenario param removed and every other param kept. */
export function stripScenarioParam(href: string): string {
  try {
    const url = new URL(href);
    url.searchParams.delete(SCENARIO_PARAM);
    return url.pathname + (url.search === "?" ? "" : url.search) + url.hash;
  } catch {
    return href;
  }
}
