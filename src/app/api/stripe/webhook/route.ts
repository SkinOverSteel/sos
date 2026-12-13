import type Stripe from "stripe";
import { getDb } from "@/db/client";
import { stripeEvents } from "@/db/schema";
import { applySubscription, getStripe } from "@/lib/vault/stripe";

/**
 * Stripe → entitlements. Verifies the signature against the raw body, records
 * the event id and applies it in one transaction (a failure rolls both back
 * and Stripe retries; a duplicate delivery is a no-op).
 *
 * Handled: checkout.session.completed, customer.subscription.created /
 * updated / deleted. Payment failures arrive as subscription.updated with
 * status past_due, so no invoice handler is needed.
 */
export const dynamic = "force-dynamic";

const SUBSCRIPTION_EVENTS = new Set([
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
]);

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const sig = request.headers.get("stripe-signature");
  if (!secret || !sig) return Response.json({ error: "Not configured." }, { status: 400 });

  const stripe = getStripe();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await request.text(), sig, secret);
  } catch {
    return Response.json({ error: "Bad signature." }, { status: 400 });
  }

  let subscriptionId: string | null = null;
  if (event.type === "checkout.session.completed") {
    const s = event.data.object as Stripe.Checkout.Session;
    if (s.mode === "subscription" && s.subscription) {
      subscriptionId = typeof s.subscription === "string" ? s.subscription : s.subscription.id;
    }
  } else if (SUBSCRIPTION_EVENTS.has(event.type)) {
    subscriptionId = (event.data.object as Stripe.Subscription).id;
  }
  if (!subscriptionId) return Response.json({ received: true, ignored: event.type });

  // Re-read the live subscription: never trust payload order.
  const sub = await stripe.subscriptions.retrieve(subscriptionId);

  await getDb().transaction(async (tx) => {
    const fresh = await tx.insert(stripeEvents).values({ id: event.id }).onConflictDoNothing().returning();
    if (!fresh.length) return;
    await applySubscription(tx, sub);
  });

  return Response.json({ received: true });
}
