import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Finish signing in" };

type Search = Promise<Record<string, string | string[] | undefined>>;

/**
 * Where the emailed link lands. Loading this page spends nothing; the button
 * sends the token on to Auth.js. A plain GET form, so it works without JS.
 */
export default async function ConfirmSignIn({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const fields = ["callbackUrl", "token", "email"].map((name) => [name, sp[name]] as const);
  if (typeof sp.token !== "string" || typeof sp.email !== "string") redirect("/vault/sign-in?error=Verification");
  return (
    <div className="sos-vault__stack">
      <div>
        <p className="sos-kicker">The Vault</p>
        <h1>Finish signing in</h1>
        <p className="sos-note">This link works once. If you didn&apos;t ask for it, close this page.</p>
      </div>
      <form action="/api/auth/callback/resend" method="get">
        {fields.map(([name, value]) =>
          typeof value === "string" ? <input key={name} type="hidden" name={name} value={value} /> : null,
        )}
        <button type="submit" className="sos-btn sos-btn--primary">Sign in</button>
      </form>
    </div>
  );
}
