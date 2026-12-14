/** Tier for members who joined while the Vault was free. */
export const FOUNDING = "founding";

/**
 * Entitlement rules, kept pure so they can be unit-tested without Stripe.
 *
 * A member has Vault access while the Stripe subscription is active or
 * trialing, or past_due inside the paid period (Stripe is retrying the card;
 * we don't lock a member out of their own health record over a declined card
 * on day one). Everything else (canceled, unpaid, incomplete, none) is no
 * access. Their data is never deleted by a lapse; only account deletion does
 * that.
 *
 * Founding members (tier "founding": everyone who joined while the Vault was
 * free) have access regardless of status, so turning billing on later never
 * takes the Vault away from them.
 */
export type EntitlementState = {
  tier?: string;
  status: string;
  currentPeriodEnd: Date | null;
};

export function hasVaultAccess(e: EntitlementState | null | undefined, now: Date = new Date()): boolean {
  if (!e) return false;
  if (e.tier === FOUNDING) return true;
  if (e.status === "active" || e.status === "trialing") return true;
  if (e.status === "past_due") {
    return Boolean(e.currentPeriodEnd && e.currentPeriodEnd.getTime() > now.getTime());
  }
  return false;
}

/** The subset of a Stripe Subscription this app reads. */
export type SubscriptionLike = {
  id: string;
  status: string;
  customer: string | { id: string };
  items: { data: { current_period_end: number }[] };
  metadata?: Record<string, string> | null;
};

export function entitlementFromSubscription(sub: SubscriptionLike) {
  const ends = sub.items.data.map((i) => i.current_period_end).filter((n) => Number.isFinite(n));
  return {
    stripeCustomerId: typeof sub.customer === "string" ? sub.customer : sub.customer.id,
    stripeSubscriptionId: sub.id,
    status: sub.status,
    currentPeriodEnd: ends.length ? new Date(Math.max(...ends) * 1000) : null,
  };
}
