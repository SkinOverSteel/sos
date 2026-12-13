import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import type * as schema from "@/db/schema";
import { baselines, checkIns, outcomes, protocols } from "@/db/schema";
import type { InterventionCategory } from "@/lib/log";
import { LIMITS, isCategory, isResult, weeksSince, type ImportPlan } from "@/lib/vault/protocol-model";
import {
  openStatus,
  type BaselineRecord,
  type LogRepository,
  type NewCheckIn,
  type NewProtocol,
  type OutcomeRecord,
  type ProtocolPatch,
  type ProtocolRecord,
  type ProtocolStatus,
  type ProtocolSummary,
} from "./types";

/**
 * The Log in Postgres, for one member.
 *
 * Scoping rule: the repository is constructed with the signed-in member's user
 * id (from requireMember/requireViewer, never from the client) and every
 * statement it runs filters on that id. Protocol rows filter on
 * `protocols.user_id` directly; child rows (baselines, check-ins, outcomes)
 * filter through `protocol_id IN (SELECT id FROM protocols WHERE user_id = …)`,
 * and child writes run in a transaction after an ownership read. An id that
 * belongs to someone else is indistinguishable from one that doesn't exist.
 *
 * No "server-only" import on purpose: this module holds no secret and takes
 * its database handle as a parameter, so the unit tests can run it against an
 * in-memory Postgres (PGlite) with the real migrations applied.
 */

type VaultSchema = typeof schema;
/** Any Drizzle Postgres driver (postgres-js in the app, PGlite in tests). */
export type VaultDb = PgDatabase<PgQueryResultHKT, VaultSchema>;
type Conn = Pick<VaultDb, "select" | "insert" | "update" | "delete">;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const todayIso = () => new Date().toISOString().slice(0, 10);

export class DbLogRepo implements LogRepository {
  constructor(
    private readonly db: VaultDb,
    readonly userId: string,
  ) {
    if (!UUID.test(userId)) throw new Error("DbLogRepo needs the signed-in member's user id.");
  }

  /** `protocols.id IN (this member's protocol with that id)`, for child-table filters. */
  private ownedIds(c: Conn, id: string) {
    return c
      .select({ id: protocols.id })
      .from(protocols)
      .where(and(eq(protocols.id, id), eq(protocols.userId, this.userId)));
  }

  private async own(c: Conn, id: string) {
    if (!UUID.test(id)) return null;
    const [p] = await c
      .select()
      .from(protocols)
      .where(and(eq(protocols.id, id), eq(protocols.userId, this.userId)));
    return p ?? null;
  }

  private async touch(c: Conn, id: string) {
    await c
      .update(protocols)
      .set({ updatedAt: new Date() })
      .where(and(eq(protocols.id, id), eq(protocols.userId, this.userId)));
  }

  async list(): Promise<ProtocolSummary[]> {
    const rows = await this.db
      .select({
        id: protocols.id,
        title: protocols.title,
        status: protocols.status,
        startedAt: protocols.startedAt,
        updatedAt: protocols.updatedAt,
      })
      .from(protocols)
      .where(eq(protocols.userId, this.userId))
      .orderBy(desc(protocols.updatedAt));
    return rows.map((r) => ({ ...r, status: r.status as ProtocolStatus, updatedAt: r.updatedAt.toISOString() }));
  }

  async get(id: string): Promise<ProtocolRecord | null> {
    const p = await this.own(this.db, id);
    if (!p) return null;
    const [[b], checks, [o]] = await Promise.all([
      this.db.select().from(baselines).where(inArray(baselines.protocolId, this.ownedIds(this.db, id))),
      this.db
        .select()
        .from(checkIns)
        .where(inArray(checkIns.protocolId, this.ownedIds(this.db, id)))
        .orderBy(asc(checkIns.date), asc(checkIns.createdAt)),
      this.db.select().from(outcomes).where(inArray(outcomes.protocolId, this.ownedIds(this.db, id))),
    ]);
    return {
      id: p.id,
      title: p.title,
      goal: p.goal,
      status: p.status as ProtocolStatus,
      startedAt: p.startedAt,
      updatedAt: p.updatedAt.toISOString(),
      interventionCategory: isCategory(p.interventionCategory) ? (p.interventionCategory as InterventionCategory) : null,
      interventionText: p.interventionText,
      baseline: b ? { date: b.date, labs: b.labs, iief5: b.iief5, notes: b.notes } : null,
      checkIns: checks.map((c) => ({ id: c.id, date: c.date, week: c.week, metrics: c.metrics, notes: c.notes })),
      outcome: o
        ? { date: o.date, result: isResult(o.result) ? o.result : "unchanged", iief5: o.iief5, summary: o.summary, labs: o.labs }
        : null,
    };
  }

  async create(input: NewProtocol): Promise<string> {
    return this.db.transaction(async (tx) => {
      const [p] = await tx
        .insert(protocols)
        .values({
          userId: this.userId,
          title: input.title || "Untitled protocol",
          goal: input.goal ?? "",
          interventionCategory: input.interventionCategory ?? null,
        })
        .returning({ id: protocols.id });
      await tx.insert(baselines).values({ protocolId: p.id, date: todayIso() });
      return p.id;
    });
  }

  async update(id: string, patch: ProtocolPatch): Promise<boolean> {
    return this.db.transaction(async (tx) => {
      const p = await this.own(tx, id);
      if (!p) return false;
      const startedAt = patch.startedAt !== undefined ? patch.startedAt : p.startedAt;
      const interventionText = patch.interventionText ?? p.interventionText;
      await tx
        .update(protocols)
        .set({
          title: patch.title || p.title,
          goal: patch.goal ?? p.goal,
          interventionCategory:
            patch.interventionCategory !== undefined ? patch.interventionCategory : p.interventionCategory,
          interventionText,
          startedAt,
          status: p.status === "closed" ? "closed" : openStatus(startedAt, interventionText),
          updatedAt: new Date(),
        })
        .where(and(eq(protocols.id, p.id), eq(protocols.userId, this.userId)));
      // Weeks derive from the start date (same rule as weeksSince); keep them in step when it moves.
      if (startedAt !== p.startedAt) {
        await tx
          .update(checkIns)
          .set({
            week: startedAt
              ? sql`CASE WHEN ${checkIns.date} < ${startedAt}::date THEN 0 ELSE (${checkIns.date} - ${startedAt}::date) / 7 + 1 END`
              : 0,
          })
          .where(inArray(checkIns.protocolId, this.ownedIds(tx, p.id)));
      }
      return true;
    });
  }

  async saveBaseline(id: string, baseline: BaselineRecord): Promise<boolean> {
    return this.db.transaction(async (tx) => {
      const p = await this.own(tx, id);
      if (!p) return false;
      await tx
        .insert(baselines)
        .values({ protocolId: p.id, ...baseline })
        .onConflictDoUpdate({ target: baselines.protocolId, set: baseline });
      await this.touch(tx, p.id);
      return true;
    });
  }

  async addCheckIn(id: string, c: NewCheckIn): Promise<string | null> {
    return this.db.transaction(async (tx) => {
      const p = await this.own(tx, id);
      if (!p) return null;
      const [{ n }] = await tx
        .select({ n: sql<number>`count(*)::int` })
        .from(checkIns)
        .where(inArray(checkIns.protocolId, this.ownedIds(tx, p.id)));
      if (n >= LIMITS.checkIns) return null;
      const [row] = await tx
        .insert(checkIns)
        .values({
          protocolId: p.id,
          date: c.date,
          week: weeksSince(p.startedAt, c.date),
          metrics: { firmness: c.firmness, confidence: c.confidence, sideEffects: c.sideEffects },
          notes: c.notes,
        })
        .returning({ id: checkIns.id });
      await this.touch(tx, p.id);
      return row.id;
    });
  }

  async deleteCheckIn(id: string, checkInId: string): Promise<boolean> {
    if (!UUID.test(id) || !UUID.test(checkInId)) return false;
    return this.db.transaction(async (tx) => {
      const gone = await tx
        .delete(checkIns)
        .where(and(eq(checkIns.id, checkInId), inArray(checkIns.protocolId, this.ownedIds(tx, id))))
        .returning({ id: checkIns.id });
      if (!gone.length) return false;
      await this.touch(tx, id);
      return true;
    });
  }

  async saveOutcome(id: string, outcome: OutcomeRecord): Promise<boolean> {
    return this.db.transaction(async (tx) => {
      const p = await this.own(tx, id);
      if (!p) return false;
      await tx
        .insert(outcomes)
        .values({ protocolId: p.id, ...outcome })
        .onConflictDoUpdate({ target: outcomes.protocolId, set: outcome });
      await tx
        .update(protocols)
        .set({ status: "closed", updatedAt: new Date() })
        .where(and(eq(protocols.id, p.id), eq(protocols.userId, this.userId)));
      return true;
    });
  }

  async reopen(id: string): Promise<boolean> {
    return this.db.transaction(async (tx) => {
      const p = await this.own(tx, id);
      if (!p) return false;
      await tx.delete(outcomes).where(inArray(outcomes.protocolId, this.ownedIds(tx, p.id)));
      await tx
        .update(protocols)
        .set({ status: openStatus(p.startedAt, p.interventionText), updatedAt: new Date() })
        .where(and(eq(protocols.id, p.id), eq(protocols.userId, this.userId)));
      return true;
    });
  }

  async remove(id: string): Promise<boolean> {
    if (!UUID.test(id)) return false;
    const gone = await this.db
      .delete(protocols)
      .where(and(eq(protocols.id, id), eq(protocols.userId, this.userId)))
      .returning({ id: protocols.id });
    return gone.length > 0;
  }

  /* ---- Vault-only ---- */

  /**
   * Write an imported browser log as one new protocol, atomically. With an
   * importKey, a repeat of the same import (retry, double click, a second tab)
   * returns the protocol the first one made and writes nothing.
   */
  async importPlan(plan: ImportPlan, importKey: string | null): Promise<{ id: string; created: boolean }> {
    return this.db.transaction(async (tx) => {
      const inserted = await tx
        .insert(protocols)
        .values({ userId: this.userId, importKey, ...plan.protocol })
        .onConflictDoNothing({ target: [protocols.userId, protocols.importKey] })
        .returning({ id: protocols.id });
      if (!inserted.length) {
        const [existing] = await tx
          .select({ id: protocols.id })
          .from(protocols)
          .where(and(eq(protocols.userId, this.userId), eq(protocols.importKey, importKey ?? "")));
        return { id: existing.id, created: false };
      }
      const id = inserted[0].id;
      await tx.insert(baselines).values({ protocolId: id, ...plan.baseline });
      if (plan.checkIns.length) {
        await tx.insert(checkIns).values(plan.checkIns.map((c) => ({ protocolId: id, ...c })));
      }
      if (plan.outcome) await tx.insert(outcomes).values({ protocolId: id, ...plan.outcome });
      return { id, created: true };
    });
  }

  /** Every protocol this member owns, in full. For the account data export. */
  async exportAll(): Promise<ProtocolRecord[]> {
    const out: ProtocolRecord[] = [];
    for (const s of await this.list()) {
      const r = await this.get(s.id);
      if (r) out.push(r);
    }
    return out;
  }
}
