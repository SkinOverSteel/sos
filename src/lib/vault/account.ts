import "server-only";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { entitlements, users, verificationTokens } from "@/db/schema";
import { getStripe } from "./stripe";

/**
 * Hard-delete a member. The privacy commitment: when this returns, no row
 * that belongs to them exists in our database. Every member-owned table
 * cascades from vault.users (sessions, entitlements, protocols → baselines,
 * check-ins, outcomes), so one DELETE removes all of it. Pending magic-link
 * tokens are keyed by email rather than user id, so they go explicitly, in
 * the same transaction.
 *
 * Billing first: the Stripe customer is deleted (which cancels any live
 * subscription immediately) before our rows go, so a member is never billed
 * after deleting. If Stripe fails, nothing is deleted and the caller reports
 * it; Stripe keeps its own invoice records as tax law requires, which the
 * privacy page states.
 */
export async function deleteAccount(userId: string): Promise<void> {
  const db = getDb();
  const [ent] = await db
    .select({ customer: entitlements.stripeCustomerId })
    .from(entitlements)
    .where(eq(entitlements.userId, userId));

  if (ent?.customer) {
    try {
      await getStripe().customers.del(ent.customer);
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code !== "resource_missing") throw err;
    }
  }

  await db.transaction(async (tx) => {
    const [u] = await tx.select({ email: users.email }).from(users).where(eq(users.id, userId));
    if (u) {
      await tx.delete(verificationTokens).where(sql`lower(${verificationTokens.identifier}) = ${u.email.toLowerCase()}`);
    }
    await tx.delete(users).where(eq(users.id, userId));
  });
}
