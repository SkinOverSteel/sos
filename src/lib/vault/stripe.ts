import "server-only";
import Stripe from "stripe";
import { eq } from "drizzle-orm";
import type { Tx } from "@/db/client";
import { entitlements, users } from "@/db/schema";
import { entitlementFromSubscription } from "./entitlement";

/**
 * Stripe for Vault billing. Env: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET,
 * STRIPE_PRICE_MONTHLY, STRIPE_PRICE_ANNUAL.
 *
 * Billing never touches an evidence grade, a ranking, or member content; it
 * only flips the entitlements row.
 */
let client: Stripe | null = null;

export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set.");
  client ??= new Stripe(key, { appInfo: { name: "skinoversteel-vault" } });
  return client;
}

export type Interval = "monthly" | "annual";

export function priceId(interval: Interval): string | null {
  return (interval === "monthly" ? process.env.STRIPE_PRICE_MONTHLY : process.env.STRIPE_PRICE_ANNUAL) || null;
}

export type DisplayPrice = { interval: Interval; amount: string; per: string };

let priceCache: { at: number; prices: DisplayPrice[] } | null = null;

/**
 * Prices for the marketing page, read from the Stripe Price objects the env
 * names, so the displayed amount can never drift from what Checkout charges.
 * Cached for an hour per server instance. Empty when Stripe isn't configured,
 * and the page then says pricing is coming rather than inventing a number.
 */
export async function getDisplayPrices(): Promise<DisplayPrice[]> {
  if (priceCache && Date.now() - priceCache.at < 3600_000) return priceCache.prices;
  if (!process.env.STRIPE_SECRET_KEY) return [];
  const out: DisplayPrice[] = [];
  for (const interval of ["monthly", "annual"] as const) {
    const id = priceId(interval);
    if (!id) continue;
    try {
      const p = await getStripe().prices.retrieve(id);
      if (p.unit_amount == null) continue;
      out.push({
        interval,
        amount: new Intl.NumberFormat("en-US", { style: "currency", currency: p.currency }).format(p.unit_amount / 100),
        per: p.recurring?.interval === "year" ? "year" : "month",
      });
    } catch {
      // A bad price id hides that option; it never breaks the page.
    }
  }
  priceCache = { at: Date.now(), prices: out };
  return out;
}

/**
 * Apply a subscription's current state to the entitlements row. Always called
 * with a subscription freshly retrieved from Stripe, never the webhook
 * payload, so out-of-order event delivery can't regress the state.
 */
export async function applySubscription(tx: Tx, sub: Stripe.Subscription): Promise<void> {
  const e = entitlementFromSubscription(sub);
  let userId = sub.metadata?.user_id ?? null;
  if (!userId) {
    const [row] = await tx
      .select({ userId: entitlements.userId })
      .from(entitlements)
      .where(eq(entitlements.stripeCustomerId, e.stripeCustomerId));
    userId = row?.userId ?? null;
  }
  if (!userId) return; // account deleted, or not ours
  const [exists] = await tx.select({ id: users.id }).from(users).where(eq(users.id, userId));
  if (!exists) return;

  await tx
    .insert(entitlements)
    .values({ userId, tier: "vault", ...e, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: entitlements.userId,
      set: { ...e, updatedAt: new Date() },
    });
}
