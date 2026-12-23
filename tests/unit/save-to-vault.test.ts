import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { LOG_STORAGE_KEY, newLog, type Log } from "@/lib/log";
import { DbLogRepo, type VaultDb } from "@/lib/log-repo/db";
import { importRawLog } from "@/lib/log-repo/import-log";
import { LocalLogRepo } from "@/lib/log-repo/local";
import { saveLocalToVault, type ImportResult } from "@/lib/log-repo/save-to-vault";
import { makeUser, testDb } from "./helpers/db";
import { installLocalStorage } from "./helpers/storage";

let store: Map<string, string>;
let local: LocalLogRepo;

beforeEach(() => {
  store = installLocalStorage();
  local = new LocalLogRepo();
});

function seed(): Log {
  const log: Log = {
    ...newLog(),
    createdAt: "2026-05-01T08:00:00.000Z",
    updatedAt: "2026-05-15T08:00:00.000Z",
    baseline: { date: "2026-05-01", shim: 10, notes: "start" },
    intervention: { category: "lifestyle", name: "Walking 30 min", regimen: "", prescriber: "", started: "2026-05-02" },
    checkins: [
      { id: "c1", date: "2026-05-09", firmness: 2, confidence: 2, sideEffects: "", notes: "" },
      { id: "c2", date: "2026-05-16", firmness: 3, confidence: 3, sideEffects: "none", notes: "better sleep" },
    ],
  };
  store.set(LOG_STORAGE_KEY, JSON.stringify(log));
  return log;
}

const ok: ImportResult = { ok: true, protocolId: "p1", created: true };

describe("saveLocalToVault: clear the browser copy only after the write succeeds", () => {
  it("does nothing when the browser holds no log", async () => {
    const send = vi.fn();
    const r = await saveLocalToVault(local, send);
    expect(r).toMatchObject({ ok: false, cleared: false });
    expect(send).not.toHaveBeenCalled();
  });

  it("never reports cleanup when removal fails or storage becomes inaccessible", async () => {
    seed();
    vi.spyOn(local, "clear").mockImplementation(() => {});
    expect(await saveLocalToVault(local, async () => ok)).toEqual({ ...ok, cleared: false });
    const snapshot = local.readRaw();
    vi.spyOn(local, "readRaw").mockReturnValueOnce(snapshot).mockReturnValueOnce(snapshot).mockReturnValue(undefined);
    expect(await saveLocalToVault(local, async () => ok)).toEqual({ ...ok, cleared: false });
  });

  it("sends the stored JSON verbatim, then clears it on success", async () => {
    seed();
    const raw = store.get(LOG_STORAGE_KEY);
    const send = vi.fn(async () => ok);
    const r = await saveLocalToVault(local, send);
    expect(send).toHaveBeenCalledWith(raw);
    expect(r).toEqual({ ...ok, cleared: true });
    expect(store.has(LOG_STORAGE_KEY)).toBe(false);
  });

  it("keeps the browser copy when the server reports a failure", async () => {
    seed();
    const raw = store.get(LOG_STORAGE_KEY);
    const r = await saveLocalToVault(local, async () => ({ ok: false, error: "nope" }));
    expect(r).toEqual({ ok: false, error: "nope", cleared: false });
    expect(store.get(LOG_STORAGE_KEY)).toBe(raw);
  });

  it("keeps the browser copy when the request throws (network, session expiry)", async () => {
    seed();
    const raw = store.get(LOG_STORAGE_KEY);
    const r = await saveLocalToVault(local, async () => {
      throw new Error("offline");
    });
    expect(r.ok).toBe(false);
    expect(r.cleared).toBe(false);
    expect(store.get(LOG_STORAGE_KEY)).toBe(raw);
  });

  it("keeps the browser copy if another tab edited it during the save", async () => {
    seed();
    const r = await saveLocalToVault(local, async () => {
      store.set(LOG_STORAGE_KEY, JSON.stringify({ ...newLog(), updatedAt: "edited elsewhere" }));
      return ok;
    });
    expect(r).toEqual({ ...ok, cleared: false });
    expect(store.has(LOG_STORAGE_KEY)).toBe(true);
  });
});

describe("Save to Vault end to end: browser log → Postgres", () => {
  let db: VaultDb;
  let close: () => Promise<void>;
  beforeAll(async () => {
    ({ db, close } = await testDb());
  });
  afterAll(async () => {
    await close();
  });

  it("moves the log into the member's account, then empties the browser", async () => {
    seed();
    const vault = new DbLogRepo(db, await makeUser(db, "e2e-import"));

    const r = await saveLocalToVault(local, (raw) => importRawLog(vault, raw));
    expect(r).toMatchObject({ ok: true, created: true, cleared: true });
    expect(local.load()).toBeNull();

    const saved = await vault.get((r as { protocolId: string }).protocolId);
    expect(saved).toMatchObject({
      title: "Walking 30 min",
      status: "active",
      startedAt: "2026-05-02",
      interventionCategory: "lifestyle",
      interventionText: "Walking 30 min",
      baseline: { date: "2026-05-01", iief5: 10, notes: "start" },
    });
    expect(saved?.checkIns.map((c) => [c.week, c.metrics.firmness, c.notes])).toEqual([
      [2, 2, ""],
      [3, 3, "better sleep"],
    ]);
  });

  it("a retried import of the same log writes nothing new", async () => {
    seed();
    const raw = store.get(LOG_STORAGE_KEY)!;
    const vault = new DbLogRepo(db, await makeUser(db, "retry-import"));
    const first = await importRawLog(vault, raw);
    const second = await importRawLog(vault, raw);
    expect(first).toMatchObject({ ok: true, created: true });
    expect(second).toMatchObject({ ok: true, created: false });
    expect(second.ok && first.ok && second.protocolId === first.protocolId).toBe(true);
    expect(await vault.list()).toHaveLength(1);
    const changed = raw.replace("better sleep", "new notes");
    expect(await importRawLog(vault, changed)).toMatchObject({ ok: true, created: true });
    expect(await vault.list()).toHaveLength(2);
  });

  it("rejects malformed or oversized input and leaves the browser copy", async () => {
    const vault = new DbLogRepo(db, await makeUser(db, "bad-import"));
    expect(await importRawLog(vault, "{not json")).toMatchObject({ ok: false });
    expect(await importRawLog(vault, JSON.stringify({ version: 2 }))).toMatchObject({ ok: false });
    expect(await importRawLog(vault, "x".repeat(2_000_001))).toMatchObject({ ok: false });
    expect(await importRawLog(vault, 42)).toMatchObject({ ok: false });

    store.set(LOG_STORAGE_KEY, "{not json");
    const r = await saveLocalToVault(local, (raw) => importRawLog(vault, raw));
    expect(r.cleared).toBe(false);
    expect(store.get(LOG_STORAGE_KEY)).toBe("{not json");
    expect(await vault.list()).toEqual([]);
  });
});

it("keeps structured lab history local when saving a protocol to Vault", async () => {
  const log = seed();
  const row = {id:"one", measure:"total" as const, day:"2026-01-01", value:"512"};
  local.save({...log, labHistory:[row]});
  const send = vi.fn(async (_raw:string) => ok);
  const result = await saveLocalToVault(local,send);
  expect(result.cleared).toBe(false);
  expect(JSON.parse(send.mock.calls[0][0])).not.toHaveProperty("labHistory");
  expect(local.load()?.labHistory).toEqual([row]);
});

it("stops unreadable local history before any Vault request",async () => {
  const send = vi.fn();
  for (const raw of ['{"labHistory":[',JSON.stringify({...seed(),labHistory:[{value:"broken"}]})]) {
    store.set(LOG_STORAGE_KEY,raw);
    expect(await saveLocalToVault(local,send)).toMatchObject({ok:false,cleared:false});
    expect(store.get(LOG_STORAGE_KEY)).toBe(raw);
  }
  expect(send).not.toHaveBeenCalled();
});
