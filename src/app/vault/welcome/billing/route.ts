import { redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { billingEnabled } from "@/lib/vault/flags";
import { getStripe } from "@/lib/vault/stripe";
import { syncCheckoutSession, type StripeLike } from "@/lib/vault/stripe-sync";
import { requireViewer } from "@/lib/vault/viewer";

/**
 * Stripe Checkout's success_url. Applies the new subscription right away
 * (syncCheckoutSession checks it belongs to this member) so they land in the
 * Vault without waiting for the webhook. If Stripe is slow, the webhook still
 * catches up; the dashboard just says so.
 */
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!billingEnabled()) redirect("/vault");
  const v = await requireViewer();
  const sessionId = new URL(request.url).searchParams.get("session_id") ?? "";
  let ok = false;
  try {
    ok = await syncCheckoutSession(getDb(), getStripe() as unknown as StripeLike, sessionId, v.id);
  } catch {
    ok = false;
  }
  redirect(ok ? "/vault?welcome=1" : "/vault?billing=pending");
}
