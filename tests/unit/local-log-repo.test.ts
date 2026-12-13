import { beforeEach, describe, expect, it } from "vitest";
import { LOG_STORAGE_KEY, clearLog, loadLog, newLog, saveLog, type Log } from "@/lib/log";
import { LOCAL_ID, LocalLogRepo } from "@/lib/log-repo/local";
import { installLocalStorage } from "./helpers/storage";

let store: Map<string, string>;
let repo: LocalLogRepo;

beforeEach(() => {
  store = installLocalStorage();
  repo = new LocalLogRepo();
});

function seed(patch: Partial<Log> = {}): Log {
  const log: Log = {
    ...newLog(),
    createdAt: "2026-03-01T09:00:00.000Z",
    updatedAt: "2026-03-01T09:00:00.000Z",
    baseline: { date: "2026-03-01", shim: 13, notes: "before" },
    intervention: { category: "pde5", name: "Tadalafil", regimen: "as on the label", prescriber: "Dr. B", started: "2026-03-02" },
    ...patch,
  };
  store.set(LOG_STORAGE_KEY, JSON.stringify(log));
  return log;
}

describe("LocalLogRepo: the v1 document, unchanged", () => {
  it("reads and writes sos.log.v1 exactly as lib/log.ts does", () => {
    expect(repo.load()).toBeNull();
    const log = newLog();
    const { saved, log: written } = repo.save(log);
    expect(saved).toBe(true);
    expect(JSON.parse(store.get(LOG_STORAGE_KEY)!)).toEqual(written);
    expect(repo.load()).toEqual(loadLog());
    expect(repo.readRaw()).toBe(store.get(LOG_STORAGE_KEY));

    repo.clear();
    expect(store.has(LOG_STORAGE_KEY)).toBe(false);
  });

  it("interoperates with the plain lib/log functions in both directions", () => {
    saveLog(newLog());
    expect(repo.load()).not.toBeNull();
    repo.save(newLog());
    clearLog();
    expect(repo.load()).toBeNull();
  });

  it("rejects a corrupted document instead of surfacing it", async () => {
    store.set(LOG_STORAGE_KEY, "{\"version\":1,\"baseline\":42}");
    expect(repo.load()).toBeNull();
    expect(await repo.list()).toEqual([]);
  });

  it("writes no extra keys: one log, one key", () => {
    repo.save(newLog());
    expect([...store.keys()]).toEqual([LOG_STORAGE_KEY]);
  });
});

describe("LocalLogRepo: as a LogRepository", () => {
  it("presents the one browser log as protocol 'local'", async () => {
    seed();
    const list = await repo.list();
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ id: LOCAL_ID, title: "Tadalafil", status: "active", startedAt: "2026-03-02" });

    const r = await repo.get(LOCAL_ID);
    expect(r?.interventionText).toBe("Tadalafil\nas on the label\nDr. B");
    expect(r?.baseline).toMatchObject({ date: "2026-03-01", iief5: 13, notes: "before" });
    expect(await repo.get("anything-else")).toBeNull();
  });

  it("creates only when the browser holds no log", async () => {
    expect(await repo.create({ title: "ignored" })).toBe(LOCAL_ID);
    expect(repo.load()).not.toBeNull();
    await expect(repo.create({ title: "second" })).rejects.toThrow(/one log/);
  });

  it("keeps the separate v1 fields when the free text is unchanged", async () => {
    seed();
    const text = (await repo.get(LOCAL_ID))!.interventionText;
    await repo.update(LOCAL_ID, { interventionText: text, startedAt: "2026-03-09" });
    expect(repo.load()?.intervention).toMatchObject({ name: "Tadalafil", regimen: "as on the label", prescriber: "Dr. B", started: "2026-03-09" });

    await repo.update(LOCAL_ID, { interventionText: "New words" });
    expect(repo.load()?.intervention).toMatchObject({ name: "New words", regimen: "", prescriber: "" });
  });

  it("records check-ins, outcome, reopen and delete", async () => {
    seed();
    const a = await repo.addCheckIn(LOCAL_ID, { date: "2026-03-09", firmness: 3, confidence: 4, sideEffects: "", notes: "" });
    expect(a).toBeTruthy();
    expect((await repo.get(LOCAL_ID))?.checkIns[0]).toMatchObject({ id: a, week: 2, metrics: { firmness: 3, confidence: 4 } });

    expect(await repo.deleteCheckIn(LOCAL_ID, "nope")).toBe(false);
    expect(await repo.deleteCheckIn(LOCAL_ID, a!)).toBe(true);

    await repo.saveOutcome(LOCAL_ID, { date: "2026-04-01", result: "improved", iief5: 19, summary: "ok", labs: [] });
    expect((await repo.get(LOCAL_ID))?.status).toBe("closed");
    expect(repo.load()?.outcome).toEqual({ date: "2026-04-01", result: "improved", shim: 19, summary: "ok" });

    await repo.reopen(LOCAL_ID);
    expect(repo.load()?.outcome).toBeNull();

    expect(await repo.remove(LOCAL_ID)).toBe(true);
    expect(repo.load()).toBeNull();
    expect(await repo.remove(LOCAL_ID)).toBe(false);
  });

  it("refuses writes to any id but 'local'", async () => {
    seed();
    const before = store.get(LOG_STORAGE_KEY);
    expect(await repo.update("x", { interventionText: "y" })).toBe(false);
    expect(await repo.addCheckIn("x", { date: "2026-03-09", firmness: 1, confidence: 1, sideEffects: "", notes: "" })).toBeNull();
    expect(await repo.remove("x")).toBe(false);
    expect(store.get(LOG_STORAGE_KEY)).toBe(before);
  });
});
