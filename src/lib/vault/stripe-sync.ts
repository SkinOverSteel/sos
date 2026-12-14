import type Stripe from "stripe";
import { eq } from "drizzle-orm";
import { entitlements, stripeEvents, users } from "@/db/schema";
import type { VaultDb } from "@/lib/log-repo/db";
import { FOUNDING, entitlementFromSubscription, type SubscriptionLike } from "./entitlement";

/**
 * Stripe → entitlements, with Stripe and the database passed in so the whole
 * path runs in unit tests (PGlite + a stub client). No "server-only" import
 * for the same reason; nothing here holds a secret.
 *
 * Rules:
 * - The subscription is always re-read from Stripe; an event payload is only
 *   a hint about which subscription changed, so out-of-order delivery can't
 *   regress state.
 * - Each event id is recorded in the same transaction as its effect, so a
 *   redelivery is a no-op and a failure rolls back both (Stripe retries).
 * - A founding member's tier is never overwritten: if one subscribes anyway,
 *   the row records the subscription but keeps the founding tier.
 */

type Conn = Pick<VaultDb, "select" | "insert" | "update">;

export type StripeLike = {
  subscriptions: { retrieve(id: string): Promise<SubscriptionLike> };
  checkout: {
    sessions: {
      retrieve(id: string): Promise<
        Pick<Stripe.Checkout.Session, "mode" | "status" | "client_reference_id"> & {
          subscription: string | { id: string } | null;
        }
      >;
    };
  };
};

export async function applySubscription(tx: Conn, sub: SubscriptionLike): Promise<string | null> {
  const e = entitlementFromSubscription(sub);
  let userId = sub.metadata?.user_id ?? null;
  if (!userId) {
    const [row] = await tx
      .select({ userId: entitlements.userId })
      .from(entitlements)
      .where(eq(entitlements.stripeCustomerId, e.stripeCustomerId));
    userId = row?.userId ?? null;
  }
  if (!userId) return null; // account deleted, or not ours
  const [exists] = await tx.select({ id: users.id }).from(users).where(eq(users.id, userId));
  if (!exists) return null;

  const [current] = await tx.select({ tier: entitlements.tier }).from(entitlements).where(eq(entitlements.userId, userId));
  const tier = current?.tier === FOUNDING ? FOUNDING : "vault";
  await tx
    .insert(entitlements)
    .values({ userId, tier, ...e, updatedAt: new Date() })
    .onConflictDoUpdate({ target: entitlements.userId, set: { ...e, tier, updatedAt: new Date() } });
  return userId;
}

const SUBSCRIPTION_EVENTS = new Set([
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
]);

export type EventLike = { id: string; type: string; data: { object: unknown } };

/** Which subscription an event is about, or null if we don't act on it. */
export function subscriptionIdOf(event: EventLike): string | null {
  if (event.type === "checkout.session.completed") {
    const s = event.data.object as { mode?: string; subscription?: string | { id: string } | null };
    if (s.mode === "subscription" && s.subscription) {
      return typeof s.subscription === "string" ? s.subscription : s.subscription.id;
    }
    return null;
  }
  if (SUBSCRIPTION_EVENTS.has(event.type)) return (event.data.object as { id: string }).id;
  return null;
}

export type HandleResult = { status: "applied" | "duplicate" | "ignored" | "unmatched" };

export async function handleStripeEvent(db: VaultDb, stripe: StripeLike, event: EventLike): Promise<HandleResult> {
  const subscriptionId = subscriptionIdOf(event);
  if (!subscriptionId) return { status: "ignored" };
  const sub = await stripe.subscriptions.retrieve(subscriptionId);
  return db.transaction(async (tx) => {
    const fresh = await tx.insert(stripeEvents).values({ id: event.id }).onConflictDoNothing().returning();
    if (!fresh.length) return { status: "duplicate" } as const;
    return { status: (await applySubscription(tx, sub)) ? "applied" : "unmatched" } as const;
  });
}

/**
 * The Checkout return page calls this so a member who just paid lands in the
 * Vault without waiting for the webhook. The session must belong to the
 * signed-in member (client_reference_id) and be complete; then it applies the
 * same subscription the webhook would. Safe to repeat and to race the webhook.
 */
export async function syncCheckoutSession(
  db: VaultDb,
  stripe: StripeLike,
  sessionId: string,
  userId: string,
): Promise<boolean> {
  if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return false;
  const s = await stripe.checkout.sessions.retrieve(sessionId);
  if (s.client_reference_id !== userId || s.mode !== "subscription" || s.status !== "complete" || !s.subscription) {
    return false;
  }
  const sub = await stripe.subscriptions.retrieve(typeof s.subscription === "string" ? s.subscription : s.subscription.id);
  if ((sub.metadata?.user_id ?? userId) !== userId) return false;
  return db.transaction(async (tx) => (await applySubscription(tx, { ...sub, metadata: { ...sub.metadata, user_id: userId } })) === userId);
}
