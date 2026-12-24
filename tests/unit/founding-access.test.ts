import { afterAll, beforeAll, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { entitlements } from "@/db/schema";
import type { VaultDb } from "@/lib/log-repo/db";
import { FOUNDING, hasVaultAccess } from "@/lib/vault/entitlement";
import { grantFounding } from "@/lib/vault/founding";
import { makeUser, testDb } from "./helpers/db";

let db: VaultDb;
let close: () => Promise<void>;
beforeAll(async () => {
  ({ db, close } = await testDb());
});
afterAll(async () => {
  await close();
});

const entOf = async (userId: string) => (await db.select().from(entitlements).where(eq(entitlements.userId, userId)))[0];

it("founding members keep access whatever the status", () => {
  expect(hasVaultAccess({ tier: FOUNDING, status: "canceled" })).toBe(true);
  expect(hasVaultAccess({ tier: "vault", status: "canceled" })).toBe(false);
});

it("grantFounding gives a new member access", async () => {
  const uid = await makeUser(db, "founder-new");
  expect(hasVaultAccess(await entOf(uid))).toBe(false);
  await grantFounding(db, uid);
  expect(await entOf(uid)).toMatchObject({ tier: FOUNDING, status: "active" });
});

it("grantFounding is idempotent and upgrades a lapsed row", async () => {
  const uid = await makeUser(db, "founder-one");
  await db.insert(entitlements).values({ userId: uid, status: "canceled" });
  await grantFounding(db, uid);
  await grantFounding(db, uid);
  const e = await entOf(uid);
  expect(e).toMatchObject({ tier: FOUNDING, status: "active" });
  expect(hasVaultAccess(e)).toBe(true);
});
