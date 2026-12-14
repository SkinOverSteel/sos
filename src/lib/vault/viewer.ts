import "server-only";
import { cache } from "react";
import { eq } from "drizzle-orm";
import { notFound, redirect } from "next/navigation";
import { auth, type VaultSession } from "@/auth";
import { getDb } from "@/db/client";
import { entitlements, type Entitlement } from "@/db/schema";
import { hasVaultAccess } from "./entitlement";
import { billingEnabled, vaultEnabled } from "./flags";
import { grantFounding } from "./founding";

/**
 * The authoritative access checks. proxy.ts only does an optimistic cookie
 * check; every page and server action that touches member data calls one of
 * these, which read the session and entitlement from the database.
 */
export type Viewer = {
  id: string;
  handle: string | null;
  entitlement: Entitlement | null;
  member: boolean;
};

export const getViewer = cache(async (): Promise<Viewer | null> => {
  if (!vaultEnabled()) return null;
  const session = (await auth()) as VaultSession | null;
  if (!session?.user?.id) return null;
  const db = getDb();
  let [ent] = await db.select().from(entitlements).where(eq(entitlements.userId, session.user.id));
  // Free Vault: a member with a handle becomes a founding member on first visit.
  if (!billingEnabled() && session.user.handle && !hasVaultAccess(ent ?? null)) {
    await grantFounding(db, session.user.id);
    [ent] = await db.select().from(entitlements).where(eq(entitlements.userId, session.user.id));
  }
  return {
    id: session.user.id,
    handle: session.user.handle,
    entitlement: ent ?? null,
    member: hasVaultAccess(ent ?? null),
  };
});

/** Signed in with a handle chosen. Otherwise sends them to sign in or to pick a handle. */
export async function requireViewer(): Promise<Viewer & { handle: string }> {
  if (!vaultEnabled()) notFound();
  const v = await getViewer();
  if (!v) redirect("/vault/sign-in");
  if (!v.handle) redirect("/vault/welcome");
  return v as Viewer & { handle: string };
}

/**
 * Signed in, handle chosen, and an active Vault entitlement. Otherwise the
 * marketing page. Required for every WRITE. Reading your own protocols needs
 * only requireViewer: a lapsed member keeps read-only access to their record
 * (DbLogRepo scopes every read to their user id).
 */
export async function requireMember(): Promise<Viewer & { handle: string }> {
  const v = await requireViewer();
  if (!v.member) redirect("/vault");
  return v;
}
