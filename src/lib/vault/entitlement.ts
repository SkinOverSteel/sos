/** Tier for members who joined while the Vault was free. */
export const FOUNDING = "founding";

/**
 * Entitlement rules, kept pure so they can be unit-tested without a database.
 *
 * Founding members (tier "founding": today, everyone who joins) have access
 * regardless of status. Any other tier has access only while "active". Their
 * data is never deleted by a lapse; only account deletion does that.
 */
export type EntitlementState = { tier?: string; status: string };

export function hasVaultAccess(e: EntitlementState | null | undefined): boolean {
  if (!e) return false;
  return e.tier === FOUNDING || e.status === "active";
}
