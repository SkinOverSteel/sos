import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MorseSOS } from "@/components/MorseSOS";
import { SignInForm } from "@/components/vault/SignInForm";
import { getViewer } from "@/lib/vault/viewer";
import { ErrorState } from "@/components/ErrorState";

export const metadata: Metadata = { title: "Sign in" };

type Search = Promise<Record<string, string | string[] | undefined>>;

const ERRORS: Record<string, string> = {
  Verification: "That link has expired or was already used. Request a new one.",
  Configuration: "Sign-in isn't available right now.",
  AccessDenied: "Sign-in was refused.",
};

export default async function SignInPage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const callbackUrl = typeof sp.callbackUrl === "string" ? sp.callbackUrl : undefined;
  if (await getViewer()) redirect(callbackUrl?.startsWith("/vault") ? callbackUrl : "/vault");

  if (sp.sent === "1") {
    return (
      <div className="sos-vault__stack" style={{ maxWidth: "60ch" }}>
        <p className="sos-kicker">Check your email</p>
        <h1>Link sent</h1>
        <MorseSOS dim />
        <p className="sos-note">
          The subject line is &ldquo;Your sign-in link.&rdquo; It works once and
          expires in 15 minutes. Nothing in the email mentions what this site is
          about.
        </p>
      </div>
    );
  }

  const error = typeof sp.error === "string" ? ERRORS[sp.error] ?? "Sign-in didn't work. Try again." : null;
  return (
    <div className="sos-vault__stack">
      <div>
        <p className="sos-kicker">The Vault</p>
        <h1>Sign in</h1>
        <p className="sos-note">No password. We email a one-time link. New here? The same link creates your account.</p>
      </div>
      {error && <ErrorState className="sos-vault__error">{error}</ErrorState>}
      <SignInForm callbackUrl={callbackUrl} />
    </div>
  );
}
