import "server-only";
import { pruneExpiredAccess } from "./session-control";
import { and, eq, gt, sql } from "drizzle-orm";
import type { Adapter, AdapterSession, AdapterUser } from "next-auth/adapters";
import type { Db } from "@/db/client";
import { sessions, users, verificationTokens } from "@/db/schema";

/**
 * A minimal Auth.js adapter for email-magic-link only.
 *
 * Why not @auth/drizzle-adapter: its users table requires `name` and `image`
 * columns, and the Vault holds no real-name field by design. This adapter
 * implements only what the email provider + database sessions need. It never
 * stores a name or image even when Auth.js passes one, and it never links an
 * OAuth account (there is no accounts table).
 *
 * AdapterUser.name is set to the handle so nothing downstream ever falls back
 * to showing the email.
 */
type Row = typeof users.$inferSelect;

function toAdapterUser(u: Row): AdapterUser {
  return { id: u.id, email: u.email, emailVerified: u.emailVerified, name: u.handle ?? null, image: null };
}

export function vaultAdapter(db: () => Db): Adapter {
  return {
    async createUser(data) {
      const [u] = await db()
        .insert(users)
        .values({ email: data.email.trim().toLowerCase(), emailVerified: data.emailVerified ?? null })
        .returning();
      return toAdapterUser(u);
    },
    async getUser(id) {
      const [u] = await db().select().from(users).where(eq(users.id, id));
      return u ? toAdapterUser(u) : null;
    },
    async getUserByEmail(email) {
      const [u] = await db()
        .select()
        .from(users)
        .where(sql`lower(${users.email}) = ${email.trim().toLowerCase()}`);
      return u ? toAdapterUser(u) : null;
    },
    async getUserByAccount() {
      return null; // no OAuth accounts exist
    },
    async updateUser(data) {
      const patch: Partial<Row> = {};
      if (data.emailVerified !== undefined) patch.emailVerified = data.emailVerified;
      if (data.email) patch.email = data.email.trim().toLowerCase();
      const [u] = Object.keys(patch).length
        ? await db().update(users).set(patch).where(eq(users.id, data.id)).returning()
        : await db().select().from(users).where(eq(users.id, data.id));
      return toAdapterUser(u);
    },
    async deleteUser(id) {
      await db().delete(users).where(eq(users.id, id));
    },
    async linkAccount() {
      throw new Error("The Vault signs in by email only.");
    },
    async createSession(s) {
      const [row] = await db().insert(sessions).values(s).returning();
      return row as AdapterSession;
    },
    async getSessionAndUser(sessionToken) {
      const [row] = await db()
        .select({ session: sessions, user: users })
        .from(sessions)
        .innerJoin(users, eq(users.id, sessions.userId))
        .where(and(eq(sessions.sessionToken, sessionToken), gt(sessions.expires, sql`now()`)));
      return row ? { session: row.session as AdapterSession, user: toAdapterUser(row.user) } : null;
    },
    async updateSession(s) {
      if (!s.expires) return null;
      const [row] = await db()
        .update(sessions)
        .set({ expires: s.expires })
        .where(and(eq(sessions.sessionToken, s.sessionToken), gt(sessions.expires, sql`now()`)))
        .returning();
      return (row as AdapterSession) ?? null;
    },
    async deleteSession(sessionToken) {
      await db().delete(sessions).where(eq(sessions.sessionToken, sessionToken));
    },
    async createVerificationToken(t) {
      await pruneExpiredAccess(db());
      const [row] = await db().insert(verificationTokens).values(t).returning();
      return row;
    },
    async useVerificationToken({ identifier, token }) {
      const [row] = await db()
        .delete(verificationTokens)
        .where(and(eq(verificationTokens.identifier, identifier), eq(verificationTokens.token, token)))
        .returning();
      return row && row.expires.getTime() > Date.now() ? row : null;
    },
  };
}
