import NextAuth from "next-auth";
import Resend from "next-auth/providers/resend";
import { getDb } from "@/db/client";
import { vaultAdapter } from "@/lib/vault/adapter";
import { confirmUrl, magicLinkEmail } from "@/lib/vault/email";

/**
 * Auth.js v5: email magic link via Resend, database sessions, nothing else.
 * No OAuth (no third party learns who our members are), no password, no
 * real-name field. The session exposes the user id and the pseudonymous
 * handle; the email address never leaves the server.
 *
 * Env: AUTH_SECRET, RESEND_API_KEY, EMAIL_FROM. The earlier names
 * AUTH_RESEND_KEY and VAULT_EMAIL_FROM are still read as fallbacks so an
 * existing Vercel project keeps working. AUTH_URL is only needed off Vercel
 * (Auth.js infers it from the request there).
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: vaultAdapter(getDb),
  session: { strategy: "database", maxAge: 30 * 24 * 3600, updateAge: 24 * 3600 },
  trustHost: true,
  providers: [
    Resend({
      apiKey: process.env.RESEND_API_KEY || process.env.AUTH_RESEND_KEY,
      from: process.env.EMAIL_FROM || process.env.VAULT_EMAIL_FROM || "Skin Over Steel <signin@skinoversteel.com>",
      maxAge: 15 * 60,
      async sendVerificationRequest({ identifier, url, provider }) {
        const msg = magicLinkEmail(confirmUrl(url));
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${provider.apiKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({ from: provider.from, to: identifier, ...msg }),
        });
        if (!res.ok) throw new Error(`Resend rejected the sign-in email (${res.status}).`);
      },
    }),
  ],
  pages: {
    signIn: "/vault/sign-in",
    verifyRequest: "/vault/sign-in",
    error: "/vault/sign-in",
  },
  callbacks: {
    session({ session, user }) {
      // Replace the default session shape: id + handle only, never the email.
      return {
        expires: session.expires,
        user: { id: user.id, handle: user.name ?? null },
      } as unknown as typeof session;
    },
  },
});

export type VaultSession = { expires: string; user: { id: string; handle: string | null } };
