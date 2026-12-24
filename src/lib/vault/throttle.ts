import { createHmac } from "node:crypto";
import { lt, sql } from "drizzle-orm";
import { authThrottle } from "@/db/schema";
import type { VaultDb } from "@/lib/log-repo/db";

/**
 * Magic-link throttle. Every sign-in request sends a real email through
 * Resend, so without a limit the form can flood a stranger's inbox, burn the
 * sending budget, and damage the domain's sender reputation.
 *
 * Fixed-window counters in Postgres (vault.auth_throttle), one atomic upsert
 * per key, keyed by an HMAC so the table never holds an email or an IP:
 *   - per email address: 3 per 15 minutes
 *   - per client IP:     10 per hour
 * Why Postgres: the Vault already depends on it, the volume is tiny, and a
 * dedicated store (Redis/Upstash) would add a vendor and a secret for no
 * gain at this scale. Vercel's firewall rate-limit rules can sit in front of
 * this as a coarse outer layer; they don't replace a per-address limit.
 *
 * A throttled request gets the same "check your email" answer as a sent one,
 * so the form never reveals whether an address has an account.
 */

export const LIMITS = {
  email: { max: 3, windowMs: 15 * 60_000 },
  ip: { max: 10, windowMs: 60 * 60_000 },
} as const;

export function throttleKey(secret: string, kind: "email" | "ip", value: string): string {
  return createHmac("sha256", secret).update(`${kind}:${value.trim().toLowerCase()}`).digest("base64url");
}

/** Count one hit against `key`; true if it is within `max` for the current window. */
export async function hit(db: VaultDb, key: string, max: number, windowMs: number, now = new Date()): Promise<boolean> {
  // ISO strings, not Dates: postgres.js (production) rejects a raw Date in a
  // sql template. PGlite accepts one, so only a real Postgres shows the error.
  const at = sql`${now.toISOString()}::timestamptz`;
  const cutoff = sql`${new Date(now.getTime() - windowMs).toISOString()}::timestamptz`;
  const [row] = await db
    .insert(authThrottle)
    .values({ key, windowStart: now, count: 1 })
    .onConflictDoUpdate({
      target: authThrottle.key,
      set: {
        count: sql`CASE WHEN ${authThrottle.windowStart} <= ${cutoff} THEN 1 ELSE ${authThrottle.count} + 1 END`,
        windowStart: sql`CASE WHEN ${authThrottle.windowStart} <= ${cutoff} THEN ${at} ELSE ${authThrottle.windowStart} END`,
      },
    })
    .returning({ count: authThrottle.count });
  return row.count <= max;
}

/**
 * Check both limits for one sign-in request. Both counters advance even when
 * one is already over, so hammering one address also spends the IP's budget.
 */
export async function allowSignIn(
  db: VaultDb,
  secret: string,
  email: string,
  ip: string | null,
  now = new Date(),
): Promise<boolean> {
  const byEmail = await hit(db, throttleKey(secret, "email", email), LIMITS.email.max, LIMITS.email.windowMs, now);
  const byIp = ip ? await hit(db, throttleKey(secret, "ip", ip), LIMITS.ip.max, LIMITS.ip.windowMs, now) : true;
  return byEmail && byIp;
}

/** Drop counters whose window ended over a day ago. */
export async function pruneThrottle(db: VaultDb, now = new Date()): Promise<void> {
  await db.delete(authThrottle).where(lt(authThrottle.windowStart, new Date(now.getTime() - 24 * 3600_000)));
}

/** The client IP as Vercel reports it (first x-forwarded-for hop), or null. */
export function clientIp(h: Headers): string | null {
  const xff = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return xff || h.get("x-real-ip") || null;
}
