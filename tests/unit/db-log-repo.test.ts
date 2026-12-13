import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq, sql } from "drizzle-orm";
import { baselines, checkIns, outcomes, protocols, users } from "@/db/schema";
import { DbLogRepo, type VaultDb } from "@/lib/log-repo/db";
import { planImport } from "@/lib/vault/protocol-model";
import type { Log } from "@/lib/log";
import { makeUser, testDb } from "./helpers/db";

let db: VaultDb;
let close: () => Promise<void>;

beforeAll(async () => {
  ({ db, close } = await testDb());
});
afterAll(async () => {
  await close();
});

const ciInput = (date: string, firmness = 3, confidence = 3) => ({
  date,
  firmness,
  confidence,
  sideEffects: "",
  notes: "",
});

describe("DbLogRepo", () => {
  it("refuses to exist without a real user id", () => {
    expect(() => new DbLogRepo(db, "")).toThrow();
    expect(() => new DbLogRepo(db, "not-a-uuid")).toThrow();
  });

  it("creates a protocol with an empty baseline and reads it back", async () => {
    const repo = new DbLogRepo(db, await makeUser(db, "create-reader"));
    const id = await repo.create({ title: "Spring trial", goal: "Steadier", interventionCategory: "pde5" });

    const list = await repo.list();
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ id, title: "Spring trial", status: "baseline", startedAt: null });

    const r = await repo.get(id);
    expect(r).toMatchObject({ title: "Spring trial", goal: "Steadier", interventionCategory: "pde5", interventionText: "" });
    expect(r?.baseline).toMatchObject({ labs: [], iief5: null, notes: "" });
    expect(r?.checkIns).toEqual([]);
    expect(r?.outcome).toBeNull();
  });

  it("runs the full lifecycle: intervention, check-ins, outcome, reopen, delete", async () => {
    const repo = new DbLogRepo(db, await makeUser(db, "lifecycle"));
    const id = await repo.create({ title: "Cycle" });

    expect(await repo.saveBaseline(id, { date: "2026-01-01", labs: [{ name: "Total T", value: "312", unit: "ng/dL", date: "2026-01-01" }], iief5: 14, notes: "start" })).toBe(true);
    expect(await repo.update(id, { interventionText: "As written by my urologist", startedAt: "2026-01-05" })).toBe(true);
    expect((await repo.get(id))?.status).toBe("active");

    const a = await repo.addCheckIn(id, ciInput("2026-01-12", 3, 3));
    const b = await repo.addCheckIn(id, ciInput("2026-01-19", 4, 4));
    expect(a && b).toBeTruthy();
    let r = await repo.get(id);
    expect(r?.checkIns.map((c) => c.week)).toEqual([2, 3]);
    expect(r?.baseline?.labs[0].value).toBe("312");

    // Moving the start date recomputes every week number.
    await repo.update(id, { startedAt: "2026-01-12" });
    r = await repo.get(id);
    expect(r?.checkIns.map((c) => c.week)).toEqual([1, 2]);

    expect(await repo.deleteCheckIn(id, a!)).toBe(true);
    expect((await repo.get(id))?.checkIns).toHaveLength(1);

    expect(await repo.saveOutcome(id, { date: "2026-03-01", result: "improved", iief5: 20, summary: "Better", labs: [] })).toBe(true);
    r = await repo.get(id);
    expect(r?.status).toBe("closed");
    expect(r?.outcome).toMatchObject({ result: "improved", iief5: 20 });

    // An edit while closed keeps it closed.
    await repo.update(id, { title: "Cycle, renamed" });
    expect((await repo.get(id))?.status).toBe("closed");

    expect(await repo.reopen(id)).toBe(true);
    r = await repo.get(id);
    expect(r?.status).toBe("active");
    expect(r?.outcome).toBeNull();

    expect(await repo.remove(id)).toBe(true);
    expect(await repo.get(id)).toBeNull();
    const orphans = await db.select().from(checkIns).where(eq(checkIns.protocolId, id));
    expect(orphans).toEqual([]);
  });

  it("answers not-found for malformed or unknown ids", async () => {
    const repo = new DbLogRepo(db, await makeUser(db, "unknown-ids"));
    const ghost = "00000000-0000-4000-8000-000000000000";
    for (const id of ["", "local", "1; DROP TABLE x", ghost]) {
      expect(await repo.get(id)).toBeNull();
      expect(await repo.update(id, { title: "x" })).toBe(false);
      expect(await repo.addCheckIn(id, ciInput("2026-01-01"))).toBeNull();
      expect(await repo.remove(id)).toBe(false);
    }
  });

  it("imports a browser log once per key, atomically", async () => {
    const repo = new DbLogRepo(db, await makeUser(db, "importer"));
    const log: Log = {
      version: 1,
      createdAt: "2026-02-01T10:00:00.000Z",
      updatedAt: "2026-02-20T10:00:00.000Z",
      baseline: { date: "2026-02-01", shim: 12, notes: "baseline" },
      intervention: { category: "injection", name: "Trimix", regimen: "per my handout", prescriber: "Dr. A", started: "2026-02-03" },
      checkins: [{ id: "x1", date: "2026-02-10", firmness: 4, confidence: 3, sideEffects: "", notes: "" }],
      outcome: null,
    };
    const first = await repo.importPlan(planImport(log), "k1");
    const again = await repo.importPlan(planImport(log), "k1");
    expect(first.created).toBe(true);
    expect(again).toEqual({ id: first.id, created: false });
    expect(await repo.list()).toHaveLength(1);

    const r = await repo.get(first.id);
    expect(r?.interventionText).toBe("Trimix\nper my handout\nDr. A");
    expect(r?.checkIns).toHaveLength(1);
    expect(r?.checkIns[0].week).toBe(2);

    const other = await repo.importPlan(planImport(log), "k2");
    expect(other.created).toBe(true);
    expect(await repo.list()).toHaveLength(2);
  });

  it("deleting a user cascades to every row they own", async () => {
    const uid = await makeUser(db, "cascade-me");
    const repo = new DbLogRepo(db, uid);
    const id = await repo.create({ title: "Gone soon" });
    await repo.addCheckIn(id, ciInput("2026-01-01"));
    await repo.saveOutcome(id, { date: "2026-02-01", result: "stopped", iief5: null, summary: "", labs: [] });

    await db.delete(users).where(eq(users.id, uid));
    for (const [table, col] of [
      [protocols, protocols.id],
      [baselines, baselines.protocolId],
      [checkIns, checkIns.protocolId],
      [outcomes, outcomes.protocolId],
    ] as const) {
      const rows = await db.select().from(table).where(eq(col, id));
      expect(rows).toEqual([]);
    }
  });

  it("has no dosing column anywhere in the Vault schema (hard content line #1)", async () => {
    const res = await db.execute(
      sql`SELECT table_name, column_name FROM information_schema.columns WHERE table_schema = 'vault'`,
    );
    const rows = (res as unknown as { rows: { table_name: string; column_name: string }[] }).rows;
    expect(rows.length).toBeGreaterThan(10);
    const dosing = rows.filter((r) => /dose|dosing|dosage|frequency|route|titrat|\bmg\b|units?$/i.test(r.column_name));
    expect(dosing).toEqual([]);
  });
});

describe("DbLogRepo isolation: one member can never reach another's protocol", () => {
  it("user B cannot read, list, change or delete user A's protocol", async () => {
    const alice = new DbLogRepo(db, await makeUser(db, "member-a"));
    const bob = new DbLogRepo(db, await makeUser(db, "member-b"));

    const id = await alice.create({ title: "A's private protocol", goal: "private" });
    await alice.saveBaseline(id, { date: "2026-01-01", labs: [], iief5: 11, notes: "A's notes" });
    await alice.update(id, { interventionText: "A's words", startedAt: "2026-01-02" });
    const aCheckIn = await alice.addCheckIn(id, ciInput("2026-01-09"));
    const before = await alice.get(id);

    // Read
    expect(await bob.get(id)).toBeNull();
    expect(await bob.list()).toEqual([]);
    expect(await bob.exportAll()).toEqual([]);

    // Write: every method reports not-found and changes nothing.
    expect(await bob.update(id, { title: "hijacked", interventionText: "x", startedAt: null })).toBe(false);
    expect(await bob.saveBaseline(id, { date: "2026-02-02", labs: [], iief5: 25, notes: "x" })).toBe(false);
    expect(await bob.addCheckIn(id, ciInput("2026-01-10"))).toBeNull();
    expect(await bob.deleteCheckIn(id, aCheckIn!)).toBe(false);
    expect(await bob.saveOutcome(id, { date: "2026-02-02", result: "worse", iief5: 5, summary: "x", labs: [] })).toBe(false);
    expect(await bob.reopen(id)).toBe(false);
    expect(await bob.remove(id)).toBe(false);

    // Bob's own import key can't collide into Alice's rows either.
    const log: Log = {
      version: 1,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
      baseline: { date: "2026-01-01", shim: null, notes: "" },
      intervention: null,
      checkins: [],
      outcome: null,
    };
    await alice.importPlan(planImport(log), "same-key");
    const bobImport = await bob.importPlan(planImport(log), "same-key");
    expect(bobImport.created).toBe(true);
    expect((await alice.list()).map((p) => p.id)).not.toContain(bobImport.id);

    const after = await alice.get(id);
    expect({ ...after, updatedAt: "" }).toEqual({ ...before, updatedAt: "" });
    expect(after?.updatedAt).toBe(before?.updatedAt);
  });
});
