import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { vaultEnabled } from "@/lib/vault/flags";
import { getViewer } from "@/lib/vault/viewer";
import { signOutAction } from "./actions";
import "./vault.css";

export const metadata: Metadata = {
  title: { default: "The Vault", template: "%s | The Vault | Skin Over Steel" },
  robots: { index: false, follow: false },
};

export default async function VaultLayout({ children }: { children: ReactNode }) {
  // Request-time, always: the flag and the session are read per request, so a
  // build with the flag off never bakes a static 404 into /vault.
  await connection();
  if (!vaultEnabled()) notFound();
  const viewer = await getViewer();

  return (
    <div className="sos-container sos-vault">
      <div className="sos-vault__bar">
        <span>
          The Vault
          {viewer?.handle ? (
            <>
              {" · "}
              <span className="sos-vault__handle">{viewer.handle}</span>
            </>
          ) : null}
        </span>
        <nav aria-label="Vault">
          {viewer ? (
            <>
              <Link href="/vault">Protocols</Link>
              <Link href="/vault/account">Account</Link>
              <form action={signOutAction}>
                <button type="submit" className="sos-vault__meta" style={{ background: "none", border: 0, padding: 0, cursor: "pointer" }}>
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <Link href="/vault/sign-in">Sign in</Link>
          )}
        </nav>
      </div>
      {children}
    </div>
  );
}
