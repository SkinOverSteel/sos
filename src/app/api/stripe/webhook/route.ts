import type Stripe from "stripe";
import { getDb } from "@/db/client";
import { billingEnabled } from "@/lib/vault/flags";
import { getStripe } from "@/lib/vault/stripe";
import { handleStripeEvent, type StripeLike } from "@/lib/vault/stripe-sync";

/**
 * Stripe → entitlements. Verifies the signature against the raw body, then
 * hands the event to handleStripeEvent (lib/vault/stripe-sync.ts): re-read the
 * live subscription, record the event id and apply it in one transaction, so
 * a failure rolls both back and Stripe retries, and a redelivery is a no-op.
 *
 * Handled: checkout.session.completed, customer.subscription.created /
 * updated / deleted. Payment failures arrive as subscription.updated with
 * status past_due, so no invoice handler is needed.
 *
 * 404 unless VAULT_BILLING_ENABLED (and VAULT_ENABLED, via proxy.ts).
 */
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!billingEnabled()) return Response.json({ error: "Not found." }, { status: 404 });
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

  const result = await handleStripeEvent(getDb(), stripe as unknown as StripeLike, event);
  return Response.json({ received: true, ...result });
}
