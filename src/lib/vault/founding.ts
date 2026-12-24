import { sql } from "drizzle-orm";
import { entitlements } from "@/db/schema";
import type { VaultDb } from "@/lib/log-repo/db";
import { FOUNDING } from "./entitlement";

/**
 * The Vault is free: a member with a handle and no access gets a founding
 * entitlement. It is permanent (hasVaultAccess honours the tier whatever the
 * status), so no later change to membership locks a founding member out.
 * Idempotent; safe to call on every request.
 */
export async function grantFounding(db: VaultDb, userId: string): Promise<void> {
  await db
    .insert(entitlements)
    .values({ userId, tier: FOUNDING, status: "active" })
    .onConflictDoUpdate({
      target: entitlements.userId,
      set: { tier: FOUNDING, status: "active", updatedAt: sql`now()` },
    });
}
