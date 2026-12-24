import "server-only";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db/client";
import { entitlements, users, verificationTokens } from "@/db/schema";
import { DbLogRepo } from "@/lib/log-repo/db";

/**
 * Hard-delete a member. The privacy commitment: when this returns, no row
 * that belongs to them exists in our database. Every member-owned table
 * cascades from vault.users (sessions, entitlements, protocols → baselines,
 * check-ins, outcomes), so one DELETE removes all of it. Pending magic-link
 * tokens are keyed by email rather than user id, so they go explicitly, in
 * the same transaction: if it fails, nothing is deleted and the caller says so.
 */
export async function deleteAccount(userId: string): Promise<void> {
  const db = getDb();
  await db.transaction(async (tx) => {
    const [u] = await tx.select({ email: users.email }).from(users).where(eq(users.id, userId));
    if (u) {
      await tx.delete(verificationTokens).where(sql`lower(${verificationTokens.identifier}) = ${u.email.toLowerCase()}`);
    }
    await tx.delete(users).where(eq(users.id, userId));
  });
}

/**
 * Everything we hold about a member, as one JSON document (/vault/account →
 * "Export my data"). It is their record, so it includes the sign-in email;
 * the file goes to their own browser as a download and is never rendered.
 */
export async function exportAccount(userId: string) {
  const db = getDb();
  const [u] = await db
    .select({ handle: users.handle, email: users.email, createdAt: users.createdAt })
    .from(users)
    .where(eq(users.id, userId));
  if (!u) return null;
  const [ent] = await db
    .select({ tier: entitlements.tier, status: entitlements.status })
    .from(entitlements)
    .where(eq(entitlements.userId, userId));
  return {
    format: "sos.vault.export.v1",
    exportedAt: new Date().toISOString(),
    account: { handle: u.handle, email: u.email, createdAt: u.createdAt.toISOString() },
    membership: ent ? { tier: ent.tier, status: ent.status } : null,
    protocols: await new DbLogRepo(db, userId).exportAll(),
  };
}
