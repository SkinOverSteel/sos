import type { InterventionCategory } from "@/lib/log";
import type { LabInput, Result } from "@/lib/vault/protocol-model";

/**
 * One storage contract for The Log, two homes:
 *
 * - LocalLogRepo (./local.ts): the member's browser, localStorage key
 *   `sos.log.v1`, one log, no account, no network. The free /log.
 * - DbLogRepo (./db.ts): Postgres, scoped to one signed-in member's user id
 *   at construction. Used only from server actions and server components.
 *
 * Callers hand the repository already-validated values (see
 * src/lib/vault/protocol-model.ts for the validators). Every id-taking method
 * answers "not found" (null / false) for an id the caller does not own, so a
 * forged id behaves exactly like a missing one.
 *
 * Guardrail (hard content line #1): there is no dose, unit, frequency or route
 * field anywhere in this contract. The intervention is one free-text field in
 * the member's own words.
 */

export type ProtocolStatus = "baseline" | "active" | "closed";

export type ProtocolSummary = {
  id: string;
  title: string;
  status: ProtocolStatus;
  /** ISO date (YYYY-MM-DD) the intervention started, if it has. */
  startedAt: string | null;
  /** ISO timestamp. */
  updatedAt: string;
};

export type BaselineRecord = {
  date: string;
  labs: LabInput[];
  iief5: number | null;
  notes: string;
};

export type CheckInMetrics = { firmness: number; confidence: number; sideEffects: string };

export type CheckInRecord = {
  id: string;
  date: string;
  /** Whole weeks since the intervention started, 1-based; 0 before it. */
  week: number;
  metrics: CheckInMetrics;
  notes: string;
};

export type OutcomeRecord = {
  date: string;
  result: Result;
  iief5: number | null;
  summary: string;
  labs: LabInput[];
};

export type ProtocolRecord = ProtocolSummary & {
  goal: string;
  interventionCategory: InterventionCategory | null;
  /** The member's own words. Never parsed, never normalized. */
  interventionText: string;
  baseline: BaselineRecord | null;
  checkIns: CheckInRecord[];
  outcome: OutcomeRecord | null;
};

export type NewProtocol = {
  title: string;
  goal?: string;
  interventionCategory?: InterventionCategory | null;
};

export type ProtocolPatch = Partial<{
  title: string;
  goal: string;
  interventionCategory: InterventionCategory | null;
  interventionText: string;
  startedAt: string | null;
}>;

export type NewCheckIn = { date: string; notes: string } & CheckInMetrics;

export interface LogRepository {
  /** Newest-updated first. */
  list(): Promise<ProtocolSummary[]>;
  get(id: string): Promise<ProtocolRecord | null>;
  /** Returns the new protocol's id. */
  create(input: NewProtocol): Promise<string>;
  update(id: string, patch: ProtocolPatch): Promise<boolean>;
  saveBaseline(id: string, baseline: BaselineRecord): Promise<boolean>;
  /** Returns the new check-in's id, or null if the protocol isn't found or is full. */
  addCheckIn(id: string, checkIn: NewCheckIn): Promise<string | null>;
  deleteCheckIn(id: string, checkInId: string): Promise<boolean>;
  /** Records the outcome and closes the protocol. */
  saveOutcome(id: string, outcome: OutcomeRecord): Promise<boolean>;
  /** Removes the outcome and reopens the protocol. */
  reopen(id: string): Promise<boolean>;
  remove(id: string): Promise<boolean>;
}

/** Status a protocol should have once its intervention fields change (outcome aside). */
export function openStatus(startedAt: string | null, interventionText: string): ProtocolStatus {
  return startedAt || interventionText ? "active" : "baseline";
}
