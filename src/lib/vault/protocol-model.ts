import type { InterventionCategory, Log } from "@/lib/log";

/**
 * Pure model rules for Vault protocols: input validation for server actions,
 * and the one-way mapping from an anonymous browser log (sos.log.v1) into
 * Vault rows. No database, no Next imports, so tests run under plain Node.
 *
 * Guardrail (hard content line #1, Vault edition): the Vault has no dosing
 * field, prompt or suggestion. The intervention is a single free-text field in
 * the member's own words. When a browser log is imported, its name, regimen
 * and prescriber text are copied into that field verbatim, without labels, as
 * the member's own record; we never parse, normalize or echo a dose back.
 */

export const CATEGORIES: readonly InterventionCategory[] = [
  "pde5",
  "trt",
  "injection",
  "shockwave",
  "lifestyle",
  "psych",
  "other-rx",
  "unsupervised",
];

export const RESULTS = ["improved", "unchanged", "worse", "stopped"] as const;
export type Result = (typeof RESULTS)[number];

export const LIMITS = {
  title: 120,
  goal: 500,
  intervention: 2000,
  notes: 4000,
  sideEffects: 1000,
  summary: 4000,
  labName: 60,
  labValue: 40,
  labUnit: 20,
  labs: 40,
  checkIns: 520,
} as const;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDate(v: unknown): v is string {
  if (typeof v !== "string" || !ISO_DATE.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

export function clip(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export function isCategory(v: unknown): v is InterventionCategory {
  return typeof v === "string" && (CATEGORIES as readonly string[]).includes(v);
}

export function isResult(v: unknown): v is Result {
  return typeof v === "string" && (RESULTS as readonly string[]).includes(v);
}

export function scoreOrNull(v: unknown, min: number, max: number): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
}

/** Whole weeks between the intervention start and a date, 1-based; 0 if not started or before it. */
export function weeksSince(startedIso: string | null | undefined, dateIso: string): number {
  if (!startedIso) return 0;
  const ms = Date.parse(dateIso) - Date.parse(startedIso);
  if (!Number.isFinite(ms) || ms < 0) return 0;
  return Math.floor(ms / (7 * 24 * 3600 * 1000)) + 1;
}

export type LabInput = { name: string; value: string; unit: string; date: string };

/** Labs as the member typed them. Values stay strings ("<0.5", "312"): we record, we don't interpret. */
export function parseLabs(v: unknown): LabInput[] {
  if (!Array.isArray(v)) return [];
  const out: LabInput[] = [];
  for (const raw of v.slice(0, LIMITS.labs)) {
    if (typeof raw !== "object" || raw === null) continue;
    const r = raw as Record<string, unknown>;
    const name = clip(r.name, LIMITS.labName);
    const value = clip(r.value, LIMITS.labValue);
    if (!name || !value) continue;
    out.push({
      name,
      value,
      unit: clip(r.unit, LIMITS.labUnit),
      date: isIsoDate(r.date) ? r.date : "",
    });
  }
  return out;
}

/* ---- browser log → Vault rows ---- */

export type ImportPlan = {
  protocol: {
    title: string;
    goal: string;
    status: "baseline" | "active" | "closed";
    startedAt: string | null;
    interventionCategory: InterventionCategory | null;
    interventionText: string;
  };
  baseline: { date: string; labs: LabInput[]; iief5: number | null; notes: string };
  checkIns: {
    date: string;
    week: number;
    metrics: { firmness: number; confidence: number; sideEffects: string };
    notes: string;
  }[];
  outcome: { date: string; result: Result; iief5: number | null; summary: string; labs: LabInput[] } | null;
};

/**
 * Map a validated browser log (run it through parseImport first) to rows.
 * Nothing is dropped except what fails validation: an invalid date falls back
 * to the log's creation day rather than losing the entry.
 */
export function planImport(log: Log): ImportPlan {
  const fallbackDate = isIsoDate(log.createdAt.slice(0, 10)) ? log.createdAt.slice(0, 10) : "1970-01-01";
  const day = (d: string) => (isIsoDate(d) ? d : fallbackDate);
  const iv = log.intervention;
  const startedAt = iv && isIsoDate(iv.started) ? iv.started : null;

  const interventionText = iv
    ? [iv.name, iv.regimen, iv.prescriber]
        .map((s) => s.trim())
        .filter(Boolean)
        .join("\n")
        .slice(0, LIMITS.intervention)
    : "";

  return {
    protocol: {
      title: clip(iv?.name, LIMITS.title) || "Imported log",
      goal: "",
      status: log.outcome ? "closed" : iv ? "active" : "baseline",
      startedAt,
      interventionCategory: iv && isCategory(iv.category) ? iv.category : null,
      interventionText,
    },
    baseline: {
      date: day(log.baseline.date),
      labs: [],
      iief5: scoreOrNull(log.baseline.shim, 5, 25),
      notes: clip(log.baseline.notes, LIMITS.notes),
    },
    checkIns: log.checkins.slice(0, LIMITS.checkIns).map((c) => ({
      date: day(c.date),
      week: weeksSince(startedAt, day(c.date)),
      metrics: {
        firmness: c.firmness,
        confidence: c.confidence,
        sideEffects: clip(c.sideEffects, LIMITS.sideEffects),
      },
      notes: clip(c.notes, LIMITS.notes),
    })),
    outcome: log.outcome
      ? {
          date: day(log.outcome.date),
          result: isResult(log.outcome.result) ? log.outcome.result : "unchanged",
          iief5: scoreOrNull(log.outcome.shim, 5, 25),
          summary: clip(log.outcome.summary, LIMITS.summary),
          labs: [],
        }
      : null,
  };
}
