import { createHash } from "node:crypto";
import { eq, lte, sql } from "drizzle-orm";
import type { Db } from "@/db/client";
import { sessions, users, verificationTokens } from "@/db/schema";

// A stale-tab check only. Authorization always comes from the current session.
export function accountScope(userId: string) {
  return createHash("sha256").update("vault-account:" + userId).digest("hex");
}

export async function revokeAccess(db: Db, userId: string) {
  await db.transaction(async tx => {
    const [user] = await tx.select({ email: users.email }).from(users).where(eq(users.id, userId));
    if (!user) return;
    await tx.delete(sessions).where(eq(sessions.userId, userId));
    await tx.delete(verificationTokens)
      .where(sql`lower(${verificationTokens.identifier}) = ${user.email.toLowerCase()}`);
  });
}

// Run on credential issuance. Expiration is enforced independently on reads.
export async function pruneExpiredAccess(db: Db) {
  await db.delete(sessions).where(lte(sessions.expires, sql`now()`));
  await db.delete(verificationTokens).where(lte(verificationTokens.expires, sql`now()`));
}
