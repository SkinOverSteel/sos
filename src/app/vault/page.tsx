import { accountScope } from "@/lib/vault/session-control";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { ImportFromBrowser } from "@/components/vault/ImportFromBrowser";
import { DbLogRepo } from "@/lib/log-repo/db";
import { MorseSOS } from "@/components/MorseSOS";
import { INTERVENTIONS } from "@/lib/log";
import { getDisplayPrices } from "@/lib/vault/stripe";
import { getViewer } from "@/lib/vault/viewer";
import { billingEnabled } from "@/lib/vault/flags";
import { ReadOnlyBanner } from "@/components/vault/ReadOnlyBanner";
import type { ProtocolSummary } from "@/lib/log-repo/types";
import { CATEGORIES } from "@/lib/vault/protocol-model";
import { createProtocol, startCheckout } from "./actions";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";

type Search = Promise<Record<string, string | string[] | undefined>>;

const STATUS_LABEL = { baseline: "Baseline", active: "Active", closed: "Closed" } as const;

export default async function VaultHome({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const viewer = await getViewer();
  if (viewer && !viewer.handle) redirect("/vault/welcome");
  if (viewer?.handle) {
    // Members get the full dashboard; a lapsed member with records keeps a read-only one.
    const rows = await new DbLogRepo(getDb(), viewer.id).list();
    if (viewer.member || rows.length) {
      return <Dashboard scope={accountScope(viewer.id)} rows={rows} readOnly={!viewer.member} welcome={sp.welcome === "1"} />;
    }
  }
  return (
    <Marketing
      signedIn={Boolean(viewer)}
      from={typeof sp.from === "string" && sp.from.startsWith("/vault") ? sp.from : undefined}
      deleted={sp.deleted === "1"}
      billingUnavailable={sp.billing === "unavailable"}
      billingPending={sp.billing === "pending"}
    />
  );
}

function Dashboard({ scope, rows, readOnly, welcome }: { scope: string; rows: ProtocolSummary[]; readOnly: boolean; welcome: boolean }) {

  return (
    <div className="sos-vault__stack">
      <div>
        <p className="sos-kicker">Your protocols</p>
        <h1>The Log, kept with your account</h1>
        {welcome && <p className="sos-vault__ok">Membership active. Welcome in.</p>}
      </div>

      {readOnly && <ReadOnlyBanner />}

      {/* Renders only when this browser holds a /log: one click moves it here. */}
      {!readOnly && <ImportFromBrowser scope={scope} compact />}

      {rows.length ? (
        <ul className="sos-vault__list">
          {rows.map((p) => (
            <li key={p.id}>
              <Link href={`/vault/protocols/${p.id}`}>
                <span>{p.title}</span>
                <span className="sos-vault__meta">
                  {STATUS_LABEL[p.status as keyof typeof STATUS_LABEL] ?? p.status}
                  {p.startedAt ? ` · started ${p.startedAt}` : ""}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState variant="inline">
          <p className="sos-note">No protocols yet. Start one below, or bring over the log from this browser.</p>
        </EmptyState>
      )}

      {!readOnly && <div className="sos-vault__grid">
        <form action={createProtocol} className="sos-card">
          <p className="sos-kicker">Start a protocol</p>
          <div className="sos-vault__field">
            <label className="sos-label" htmlFor="np-title">Title</label>
            <input id="np-title" name="title" className="sos-field" maxLength={120} required placeholder="e.g. Spring 2027 trial" />
          </div>
          <div className="sos-vault__field">
            <label className="sos-label" htmlFor="np-goal">Goal, in your words</label>
            <textarea id="np-goal" name="goal" className="sos-field" rows={2} maxLength={500} />
          </div>
          <div className="sos-vault__field">
            <label className="sos-label" htmlFor="np-cat">Category</label>
            <select id="np-cat" name="category" className="sos-field" defaultValue="">
              <option value="">Not decided yet</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{INTERVENTIONS[c].label}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="sos-btn sos-btn--primary">Start protocol</button>
        </form>

        <div className="sos-card">
          <p className="sos-kicker">From this browser</p>
          <p className="sos-note">
            Kept a log at <Link href="/log">/log</Link> before joining? Move it into your account.
            The browser copy is deleted only after your account has it.
          </p>
          <Link href="/vault/import" className="sos-btn sos-btn--ghost">Save browser log to Vault</Link>
        </div>
      </div>}
    </div>
  );
}

async function Marketing({
  signedIn,
  from,
  deleted,
  billingUnavailable,
  billingPending,
}: {
  signedIn: boolean;
  from?: string;
  deleted: boolean;
  billingUnavailable: boolean;
  billingPending: boolean;
}) {
  const billing = billingEnabled();
  const prices = billing ? await getDisplayPrices() : [];
  const signInHref = `/vault/sign-in${from ? `?callbackUrl=${encodeURIComponent(from)}` : ""}`;

  return (
    <div className="sos-vault__stack">
      {deleted && (
        <p className="sos-vault__ok" role="status">
          Your account and every record in it have been deleted.
        </p>
      )}
      <div>
        <p className="sos-kicker">Membership</p>
        <h1>The Vault</h1>
        <p className="sos-note" style={{ maxWidth: "60ch" }}>
          The Log, kept with a pseudonymous account instead of one browser. Track
          more than one protocol, pick up on any device, and hand your clinician
          a one-page summary.{" "}
          {billing
            ? "Members fund the free library; nothing here is sold to anyone else."
            : "Free while we build it: everyone who joins now is a founding member. Nothing here is sold to anyone else."}
        </p>
      </div>

      <MorseSOS dim />

      <div className="sos-vault__grid">
        <section className="sos-card">
          <p className="sos-kicker">The tracker</p>
          <p className="sos-note">
            Baseline, intervention, weekly IIEF-5 item ratings, outcome. Your
            labs as you received them. Your words for what you&apos;re doing;
            dosing stays your prescriber&apos;s call and isn&apos;t a field here.
          </p>
        </section>
        <section className="sos-card">
          <p className="sos-kicker">Clinician export</p>
          <p className="sos-note">
            A print-ready summary on the same letterhead as our appointment
            sheet: baseline labs, the trend, the outcome, and the evidence grade
            for the category. A conversation aid, not advice.
          </p>
          <p style={{ margin: "10px 0 0" }}><EvidenceBadge grade="anecdote" /></p>
        </section>
        <section className="sos-card">
          <p className="sos-kicker">Community · not open yet</p>
          <p className="sos-note">
            A members&apos; forum is coming, under your handle only. Share your
            experience; don&apos;t prescribe to others. We&apos;ll say when it opens.
          </p>
        </section>
      </div>

      <section className="sos-card sos-card--deep">
        <p className="sos-kicker">Privacy, by construction</p>
        <ul className="sos-note" style={{ margin: 0, paddingLeft: "1.2em" }}>
          <li>You pick a handle. There is no real-name field anywhere.</li>
          <li>Your email signs you in and receives receipts. It is never shown.</li>
          <li>Delete your account and every record goes with it, immediately.</li>
          <li>The free browser-only Log at <Link href="/log">/log</Link> keeps working, no account needed.</li>
        </ul>
      </section>

      <section>
        <p className="sos-kicker">{billing ? "Pricing" : "Cost"}</p>
        {billingPending && (
          <p className="sos-vault__ok" role="status">
            Payment received. Stripe is still confirming it; refresh in a minute.
          </p>
        )}
        {billingUnavailable && <ErrorState className="sos-vault__error">Checkout isn&apos;t available right now. Nothing was charged.</ErrorState>}
        {prices.length ? (
          <div className="sos-vault__grid">
            {prices.map((p) => (
              <div key={p.interval} className="sos-card">
                <p className="sos-vault__price">
                  {p.amount} <small>/ {p.per}</small>
                </p>
                <p className="sos-vault__meta" style={{ margin: "6px 0 14px" }}>
                  {p.interval === "annual" ? "Billed yearly" : "Billed monthly"} · cancel anytime
                </p>
                {signedIn ? (
                  <form action={startCheckout.bind(null, p.interval)}>
                    <button type="submit" className="sos-btn sos-btn--primary">Join {p.interval === "annual" ? "yearly" : "monthly"}</button>
                  </form>
                ) : null}
              </div>
            ))}
          </div>
        ) : (
          <p className="sos-note">
            {billing
              ? "Pricing will be posted here when membership opens."
              : "None. Sign in with your email, pick a handle, and you're a founding member."}
          </p>
        )}
        <div className="sos-vault__row" style={{ marginTop: "16px" }}>
          {!signedIn && <Link href={signInHref} className="sos-btn sos-btn--primary">Sign in or create an account</Link>}
        </div>
      </section>
    </div>
  );
}
