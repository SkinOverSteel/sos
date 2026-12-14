import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { authThrottle } from "@/db/schema";
import type { VaultDb } from "@/lib/log-repo/db";
import { LIMITS, allowSignIn, clientIp, hit, pruneThrottle, throttleKey } from "@/lib/vault/throttle";
import { testDb } from "./helpers/db";

let db: VaultDb;
let close: () => Promise<void>;
beforeAll(async () => {
  ({ db, close } = await testDb());
});
afterAll(async () => {
  await close();
});

const SECRET = "test-secret";
const t0 = new Date("2026-12-14T12:00:00Z");
const at = (ms: number) => new Date(t0.getTime() + ms);

describe("sign-in throttle", () => {
  it("allows 3 links per email per 15 minutes, then resets", async () => {
    const results = [];
    for (let i = 0; i < 4; i++) results.push(await allowSignIn(db, SECRET, "A@Example.test", null, at(i * 1000)));
    expect(results).toEqual([true, true, true, false]);
    // Same address in different case is the same key.
    expect(await allowSignIn(db, SECRET, "a@example.test", null, at(10_000))).toBe(false);
    expect(await allowSignIn(db, SECRET, "a@example.test", null, at(LIMITS.email.windowMs + 1))).toBe(true);
  });

  it("allows 10 requests per IP per hour across different addresses", async () => {
    const ip = "203.0.113.7";
    const results = [];
    for (let i = 0; i < 11; i++) results.push(await allowSignIn(db, SECRET, `u${i}@example.test`, ip, at(i)));
    expect(results.slice(0, 10).every(Boolean)).toBe(true);
    expect(results[10]).toBe(false);
    expect(await allowSignIn(db, SECRET, "fresh@example.test", "198.51.100.1", at(20))).toBe(true);
  });

  it("stores only keyed hashes, never an email or IP", async () => {
    await allowSignIn(db, SECRET, "private@example.test", "192.0.2.55", t0);
    const rows = await db.select().from(authThrottle);
    const dump = JSON.stringify(rows);
    expect(dump).not.toMatch(/private|example|192\.0\.2/);
    expect(throttleKey(SECRET, "email", "x@y.z")).not.toBe(throttleKey("other", "email", "x@y.z"));
  });

  it("counts atomically under concurrent requests", async () => {
    const key = throttleKey(SECRET, "email", "burst@example.test");
    const results = await Promise.all(Array.from({ length: 8 }, () => hit(db, key, 3, 60_000, t0)));
    expect(results.filter(Boolean)).toHaveLength(3);
  });

  it("prunes counters older than a day", async () => {
    const key = throttleKey(SECRET, "email", "old@example.test");
    await hit(db, key, 3, 60_000, at(-3 * 86400_000));
    await pruneThrottle(db, t0);
    const rows = await db.select().from(authThrottle);
    expect(rows.find((r) => r.key === key)).toBeUndefined();
  });

  it("reads the client IP from the first forwarded hop", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "203.0.113.1, 10.0.0.1" }))).toBe("203.0.113.1");
    expect(clientIp(new Headers({ "x-real-ip": "203.0.113.2" }))).toBe("203.0.113.2");
    expect(clientIp(new Headers())).toBeNull();
  });
});
