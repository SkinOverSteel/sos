import "server-only";
import Stripe from "stripe";

/**
 * Stripe for Vault billing. Env: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET,
 * STRIPE_PRICE_MONTHLY, STRIPE_PRICE_ANNUAL.
 *
 * Billing never touches an evidence grade, a ranking, or member content; it
 * only flips the entitlements row.
 */
export const STRIPE_API_VERSION = "2026-11-18.endive" as const;

let client: Stripe | null = null;

export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set.");
  // Pinned: we read current_period_end from subscription items, which needs
  // this API generation. Create the webhook endpoint on the same version.
  client ??= new Stripe(key, { apiVersion: STRIPE_API_VERSION, appInfo: { name: "skinoversteel-vault" } });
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

export { applySubscription } from "./stripe-sync";
