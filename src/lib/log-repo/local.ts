import {
  LOG_STORAGE_KEY,
  clearLog,
  loadLog,
  newId,
  newLog,
  saveLog,
  type Intervention,
  type Log,
} from "@/lib/log";
import { planImport } from "@/lib/vault/protocol-model";
import type {
  BaselineRecord,
  LogRepository,
  NewCheckIn,
  NewProtocol,
  OutcomeRecord,
  ProtocolPatch,
  ProtocolRecord,
  ProtocolSummary,
} from "./types";

/**
 * The Log in this browser: localStorage key `sos.log.v1`, exactly the format
 * and behaviour /log has always had. No account, no network, one log.
 *
 * Two faces:
 * - load/save/clear/readRaw: the v1 document itself, which LogTool edits
 *   directly (it owns the richer v1 form: name, regimen and prescriber as
 *   separate fields). These are lib/log.ts's functions, unchanged.
 * - LogRepository: the same document seen as one protocol (id "local"), so
 *   "Save to Vault" and any shared UI read browser and account logs alike.
 *
 * Limits of the v1 format, by design rather than by accident: it holds one
 * log, has no title, goal or lab rows, and only stores an intervention once
 * it has a category. Writes through the repository map onto what v1 can
 * hold; anything it can't is dropped, never invented.
 */

export const LOCAL_ID = "local";

function interventionText(iv: Intervention | null): string {
  return iv ? [iv.name, iv.regimen, iv.prescriber].map((s) => s.trim()).filter(Boolean).join("\n") : "";
}

export function localRecord(log: Log): ProtocolRecord {
  const plan = planImport(log);
  return {
    id: LOCAL_ID,
    title: plan.protocol.title,
    goal: "",
    status: plan.protocol.status,
    startedAt: plan.protocol.startedAt,
    updatedAt: log.updatedAt,
    interventionCategory: plan.protocol.interventionCategory,
    interventionText: plan.protocol.interventionText,
    baseline: plan.baseline,
    checkIns: plan.checkIns.map((c, i) => ({ id: log.checkins[i].id, ...c })),
    outcome: plan.outcome,
  };
}

export class LocalLogRepo implements LogRepository {
  /* ---- the v1 document (what LogTool uses) ---- */

  load(): Log | null {
    return loadLog();
  }

  save(log: Log): { log: Log; saved: boolean } {
    return saveLog(log);
  }

  clear(): void {
    clearLog();
  }

  /** The stored JSON as-is, for "Save to Vault" (the server re-validates it). */
  readRaw(): string | null | undefined {
    try {
      return window.localStorage.getItem(LOG_STORAGE_KEY);
    } catch {
      return undefined; // Inaccessible storage is distinct from confirmed absence.
    }
  }

  /* ---- LogRepository ---- */

  private mutate(id: string, fn: (log: Log) => Log | null): boolean {
    if (id !== LOCAL_ID) return false;
    const log = loadLog();
    if (!log) return false;
    const next = fn(log);
    if (!next) return false;
    return saveLog(next).saved;
  }

  async list(): Promise<ProtocolSummary[]> {
    const log = loadLog();
    if (!log) return [];
    const { id, title, status, startedAt, updatedAt } = localRecord(log);
    return [{ id, title, status, startedAt, updatedAt }];
  }

  async get(id: string): Promise<ProtocolRecord | null> {
    if (id !== LOCAL_ID) return null;
    const log = loadLog();
    return log ? localRecord(log) : null;
  }

  async create(input: NewProtocol): Promise<string> {
    if (loadLog()) throw new Error("This browser keeps one log. Delete it or save it to the Vault first.");
    const log = newLog();
    void input; // v1 has no title or goal; the category is stored once the intervention starts.
    if (!saveLog(log).saved) throw new Error("This browser's storage is full or blocked.");
    return LOCAL_ID;
  }

  async update(id: string, patch: ProtocolPatch): Promise<boolean> {
    return this.mutate(id, (log) => {
      const cur = log.intervention;
      const category = patch.interventionCategory !== undefined ? patch.interventionCategory : (cur?.category ?? null);
      if (!category) return { ...log, intervention: null };
      const text = patch.interventionText;
      const textChanged = text !== undefined && text !== interventionText(cur);
      const next: Intervention = {
        category,
        // Free text replaces the three v1 fields only when it actually changed.
        name: textChanged ? text : (cur?.name ?? ""),
        regimen: textChanged ? "" : (cur?.regimen ?? ""),
        prescriber: textChanged ? "" : (cur?.prescriber ?? ""),
        started: patch.startedAt !== undefined ? (patch.startedAt ?? "") : (cur?.started ?? ""),
      };
      return { ...log, intervention: next };
    });
  }

  async saveBaseline(id: string, b: BaselineRecord): Promise<boolean> {
    return this.mutate(id, (log) => ({ ...log, baseline: { date: b.date, shim: b.iief5, notes: b.notes } }));
  }

  async addCheckIn(id: string, c: NewCheckIn): Promise<string | null> {
    const ciId = newId();
    const ok = this.mutate(id, (log) => ({
      ...log,
      checkins: [
        ...log.checkins,
        { id: ciId, date: c.date, firmness: c.firmness, confidence: c.confidence, sideEffects: c.sideEffects, notes: c.notes },
      ],
    }));
    return ok ? ciId : null;
  }

  async deleteCheckIn(id: string, checkInId: string): Promise<boolean> {
    return this.mutate(id, (log) => {
      const checkins = log.checkins.filter((c) => c.id !== checkInId);
      return checkins.length === log.checkins.length ? null : { ...log, checkins };
    });
  }

  async saveOutcome(id: string, o: OutcomeRecord): Promise<boolean> {
    return this.mutate(id, (log) => ({
      ...log,
      outcome: { date: o.date, result: o.result, shim: o.iief5, summary: o.summary },
    }));
  }

  async reopen(id: string): Promise<boolean> {
    return this.mutate(id, (log) => ({ ...log, outcome: null }));
  }

  async remove(id: string): Promise<boolean> {
    if (id !== LOCAL_ID || !loadLog()) return false;
    clearLog();
    return true;
  }
}

export const localLogRepo = new LocalLogRepo();

