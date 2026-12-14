export const freeUnits = ["ng/dL", "pg/mL", "pmol/L", "nmol/L"] as const;
export type FreeUnit = typeof freeUnits[number];
export const emptyInterval = { low: "", high: "", unit: "ng/dL" as FreeUnit, confirmed: false };

export function compareFreeT(nmol: number, interval: typeof emptyInterval) {
  const { unit, confirmed } = interval;
  const low = Number(interval.low);
  const high = Number(interval.high);
  if (!confirmed || !Number.isFinite(high) || !(low > 0 && low < high)) return null;
  const value = { "ng/dL": nmol * 28.84, "pg/mL": nmol * 28.84 * 10, "pmol/L": nmol * 1000, "nmol/L": nmol }[unit];
  // Keep inclusive endpoints stable after unit conversion.
  if (!Number.isFinite(value) || value <= 0) return null;
  const rounded = Number(value.toPrecision(14));
  const status = rounded < low ? "Below" : rounded > high ? "Above" : "Within";
  const raw = 20 + 60 * ((rounded - low) / (high - low));
  const position = Math.max(0, Math.min(100, raw));
  const display = Number(rounded.toPrecision(5));
  const boundary = (display < low ? "Below" : display > high ? "Above" : "Within") !== status;
  return { status, position, clipped: raw !== position, text: `${boundary ? rounded : display} ${unit} · ${status} entered range (${low}–${high} ${unit})` };
}
