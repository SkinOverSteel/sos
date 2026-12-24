import { accountScope } from "@/lib/vault/session-control";
import type { Metadata } from "next";
import Link from "next/link";
import { DeleteAccountForm } from "@/components/vault/DeleteAccountForm";
import { HandleForm } from "@/components/vault/HandleForm";
import { requireViewer } from "@/lib/vault/viewer";
import { FOUNDING } from "@/lib/vault/entitlement";
import { signOutAction, signOutEverywhere } from "../actions";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const v = await requireViewer();
  const founding = v.entitlement?.tier === FOUNDING;
  const status = founding ? "Founding member · no charge" : v.member ? "Active" : "Not a member";

  return (
    <div className="sos-vault__stack" style={{ maxWidth: "720px" }}>
      <div>
        <p className="sos-kicker">Account</p>
        <h1>{v.handle}</h1>
      </div>

      <section className="sos-card">
        <p className="sos-kicker">Membership</p>
        <p className="sos-vault__meta" style={{ marginBottom: "14px" }}>
          {status}
        </p>
        {!v.member && <Link href="/vault" className="sos-btn sos-btn--ghost">See membership</Link>}
      </section>

      <section className="sos-card">
        <p className="sos-kicker">Handle</p>
        <p className="sos-note">
          Your public name here. It is the only name the Vault shows; your email never appears.
        </p>
        <HandleForm mode="change" suggestion={v.handle} />
      </section>

      <section className="sos-card">
        <p className="sos-kicker">Your data</p>
        <p className="sos-note">
          One JSON file with your handle, sign-in email, membership status, and
          every protocol, baseline, check-in and outcome. Keep it somewhere
          private: it holds your health record.
        </p>
        <p className="sos-note">
          Signing out everywhere ends all sessions and cancels pending sign-in links.
          Request a fresh link by email to return. Local logs and downloads stay on each device.
        </p>
        <div className="sos-vault__row">
          <a href="/vault/account/export" className="sos-btn sos-btn--ghost" download>
            Export my data (JSON)
          </a>
          <form action={signOutEverywhere.bind(null, accountScope(v.id))}>
            <button type="submit" className="sos-btn sos-btn--ghost">Sign out everywhere</button>
          </form>
          <form action={signOutAction}>
            <button type="submit" className="sos-btn sos-btn--ghost">Sign out</button>
          </form>
        </div>
      </section>

      <section className="sos-card sos-vault__danger">
        <p className="sos-kicker" style={{ color: "var(--sos-emergency)" }}>Delete account</p>
        <p className="sos-note">
          Permanently deletes your handle, sign-in email, every protocol,
          baseline, check-in and outcome, immediately. There is no undo and no
          grace period. Our database host&apos;s short recovery history expires
          on its own.
        </p>
        <p className="sos-note">Want a copy first? Export your data above.</p>
        <DeleteAccountForm handle={v.handle} />
      </section>
    </div>
  );
}
