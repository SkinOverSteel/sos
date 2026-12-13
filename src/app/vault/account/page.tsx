import type { Metadata } from "next";
import Link from "next/link";
import { DeleteAccountForm } from "@/components/vault/DeleteAccountForm";
import { requireViewer } from "@/lib/vault/viewer";
import { openPortal } from "../actions";

export const metadata: Metadata = { title: "Account" };

const STATUS: Record<string, string> = {
  active: "Active",
  trialing: "Trial",
  past_due: "Payment due: update your card in billing",
  canceled: "Canceled",
  unpaid: "Unpaid",
  incomplete: "Incomplete",
  none: "Not a member",
};

export default async function AccountPage() {
  const v = await requireViewer();
  const e = v.entitlement;
  const status = e ? STATUS[e.status] ?? e.status : STATUS.none;
  const ends = e?.currentPeriodEnd
    ? e.currentPeriodEnd.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
    : null;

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
          {ends && v.member ? ` · current period ends ${ends}` : ""}
        </p>
        {e?.stripeCustomerId ? (
          <form action={openPortal}>
            <button type="submit" className="sos-btn sos-btn--ghost">Manage billing</button>
          </form>
        ) : (
          <Link href="/vault" className="sos-btn sos-btn--ghost">See membership</Link>
        )}
        <p className="sos-note sos-vault__hint">
          Billing is handled by Stripe: change card, switch plan, cancel, or download receipts.
        </p>
      </section>

      <section className="sos-card sos-vault__danger">
        <p className="sos-kicker" style={{ color: "var(--sos-emergency)" }}>Delete account</p>
        <p className="sos-note">
          Permanently deletes your handle, sign-in email, every protocol,
          baseline, check-in and outcome, and cancels any subscription
          immediately. There is no undo and no grace period. Stripe keeps the
          invoice records the law requires; we keep nothing.
        </p>
        <p className="sos-note">Want a copy first? Open each protocol&apos;s clinician export and save it as a PDF.</p>
        <DeleteAccountForm handle={v.handle} />
      </section>
    </div>
  );
}
