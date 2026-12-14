import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { entitlements, users } from "@/db/schema";
import type { VaultDb } from "@/lib/log-repo/db";
import { FOUNDING, hasVaultAccess, type SubscriptionLike } from "@/lib/vault/entitlement";
import { grantFounding } from "@/lib/vault/founding";
import { handleStripeEvent, syncCheckoutSession, type StripeLike } from "@/lib/vault/stripe-sync";
import { makeUser, testDb } from "./helpers/db";

let db: VaultDb;
let close: () => Promise<void>;
beforeAll(async () => {
  ({ db, close } = await testDb());
});
afterAll(async () => {
  await close();
});

const future = () => Math.floor(Date.now() / 1000) + 30 * 86400;
const sub = (id: string, userId: string | null, status: string, customer = `cus_${id}`): SubscriptionLike => ({
  id,
  status,
  customer,
  items: { data: [{ current_period_end: future() }] },
  metadata: userId ? { user_id: userId } : {},
});

/** A Stripe stand-in: retrieve() always returns the subscription's CURRENT state. */
function fakeStripe(subs: Map<string, SubscriptionLike>, sessions: Record<string, unknown> = {}): StripeLike {
  return {
    subscriptions: { retrieve: async (id) => subs.get(id)! },
    checkout: { sessions: { retrieve: async (id) => sessions[id] as never } },
  };
}

const entOf = async (userId: string) => (await db.select().from(entitlements).where(eq(entitlements.userId, userId)))[0];
const event = (id: string, type: string, object: unknown) => ({ id, type, data: { object } });

describe("access rules", () => {
  it("founding members keep access whatever the status", () => {
    expect(hasVaultAccess({ tier: FOUNDING, status: "canceled", currentPeriodEnd: null })).toBe(true);
    expect(hasVaultAccess({ tier: "vault", status: "canceled", currentPeriodEnd: null })).toBe(false);
  });

  it("grantFounding is idempotent and keeps Stripe ids", async () => {
    const uid = await makeUser(db, "founder-one");
    await db.insert(entitlements).values({ userId: uid, stripeCustomerId: "cus_keep", status: "canceled" });
    await grantFounding(db, uid);
    await grantFounding(db, uid);
    const e = await entOf(uid);
    expect(e).toMatchObject({ tier: FOUNDING, status: "active", stripeCustomerId: "cus_keep" });
    expect(hasVaultAccess(e)).toBe(true);
  });
});

describe("Stripe webhook handling", () => {
  it("applies a subscription, and a redelivered event is a no-op", async () => {
    const uid = await makeUser(db, "payer-one");
    const subs = new Map([["sub_1", sub("sub_1", uid, "active")]]);
    const ev = event("evt_1", "customer.subscription.created", { id: "sub_1" });
    expect(await handleStripeEvent(db, fakeStripe(subs), ev)).toEqual({ status: "applied" });
    expect(hasVaultAccess(await entOf(uid))).toBe(true);

    subs.set("sub_1", sub("sub_1", uid, "canceled"));
    expect(await handleStripeEvent(db, fakeStripe(subs), ev)).toEqual({ status: "duplicate" });
    expect((await entOf(uid)).status).toBe("active");
  });

  it("uses Stripe's current state, so a late 'created' can't undo a cancel", async () => {
    const uid = await makeUser(db, "payer-two");
    const subs = new Map([["sub_2", sub("sub_2", uid, "canceled")]]);
    await handleStripeEvent(db, fakeStripe(subs), event("evt_2b", "customer.subscription.deleted", { id: "sub_2" }));
    await handleStripeEvent(db, fakeStripe(subs), event("evt_2a", "customer.subscription.created", { id: "sub_2", status: "active" }));
    const e = await entOf(uid);
    expect(e.status).toBe("canceled");
    expect(hasVaultAccess(e)).toBe(false);
  });

  it("matches by customer id when metadata is missing, and ignores unknown customers", async () => {
    const uid = await makeUser(db, "payer-three");
    await db.insert(entitlements).values({ userId: uid, stripeCustomerId: "cus_three", status: "none" });
    const subs = new Map([
      ["sub_3", sub("sub_3", null, "active", "cus_three")],
      ["sub_x", sub("sub_x", null, "active", "cus_nobody")],
    ]);
    expect(await handleStripeEvent(db, fakeStripe(subs), event("evt_3", "customer.subscription.updated", { id: "sub_3" }))).toEqual({ status: "applied" });
    expect((await entOf(uid)).status).toBe("active");
    expect(await handleStripeEvent(db, fakeStripe(subs), event("evt_x", "customer.subscription.updated", { id: "sub_x" }))).toEqual({ status: "unmatched" });
  });

  it("does nothing for a deleted account", async () => {
    const uid = await makeUser(db, "gone-payer");
    await db.delete(users).where(eq(users.id, uid));
    const subs = new Map([["sub_4", sub("sub_4", uid, "active")]]);
    expect(await handleStripeEvent(db, fakeStripe(subs), event("evt_4", "customer.subscription.updated", { id: "sub_4" }))).toEqual({ status: "unmatched" });
    expect(await entOf(uid)).toBeUndefined();
  });

  it("follows checkout.session.completed to its subscription and ignores other events", async () => {
    const uid = await makeUser(db, "payer-five");
    const subs = new Map([["sub_5", sub("sub_5", uid, "trialing")]]);
    const done = event("evt_5", "checkout.session.completed", { mode: "subscription", subscription: "sub_5" });
    expect(await handleStripeEvent(db, fakeStripe(subs), done)).toEqual({ status: "applied" });
    expect(await handleStripeEvent(db, fakeStripe(subs), event("evt_6", "invoice.paid", {}))).toEqual({ status: "ignored" });
    expect(await handleStripeEvent(db, fakeStripe(subs), event("evt_7", "checkout.session.completed", { mode: "payment" }))).toEqual({ status: "ignored" });
  });

  it("never downgrades a founding member's tier", async () => {
    const uid = await makeUser(db, "founder-payer");
    await grantFounding(db, uid);
    const subs = new Map([["sub_6", sub("sub_6", uid, "canceled")]]);
    await handleStripeEvent(db, fakeStripe(subs), event("evt_8", "customer.subscription.deleted", { id: "sub_6" }));
    const e = await entOf(uid);
    expect(e.tier).toBe(FOUNDING);
    expect(hasVaultAccess(e)).toBe(true);
  });
});

describe("Checkout return (syncCheckoutSession)", () => {
  it("activates the member who paid, without waiting for the webhook", async () => {
    const uid = await makeUser(db, "returner");
    const subs = new Map([["sub_7", sub("sub_7", uid, "active")]]);
    const sessions = { cs_ok: { mode: "subscription", status: "complete", client_reference_id: uid, subscription: "sub_7" } };
    expect(await syncCheckoutSession(db, fakeStripe(subs, sessions), "cs_ok", uid)).toBe(true);
    expect(hasVaultAccess(await entOf(uid))).toBe(true);
    // Repeatable (refresh, or racing the webhook).
    expect(await syncCheckoutSession(db, fakeStripe(subs, sessions), "cs_ok", uid)).toBe(true);
  });

  it("refuses someone else's session, an unfinished one, or a malformed id", async () => {
    const a = await makeUser(db, "sess-owner");
    const b = await makeUser(db, "sess-thief");
    const subs = new Map([["sub_8", sub("sub_8", a, "active")]]);
    const sessions = {
      cs_a: { mode: "subscription", status: "complete", client_reference_id: a, subscription: "sub_8" },
      cs_open: { mode: "subscription", status: "open", client_reference_id: b, subscription: null },
    };
    expect(await syncCheckoutSession(db, fakeStripe(subs, sessions), "cs_a", b)).toBe(false);
    expect(await syncCheckoutSession(db, fakeStripe(subs, sessions), "cs_open", b)).toBe(false);
    expect(await syncCheckoutSession(db, fakeStripe(subs, sessions), "../etc", b)).toBe(false);
    expect(await entOf(b)).toBeUndefined();
  });
});
