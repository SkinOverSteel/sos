import Link from "next/link";

/**
 * Shown to a member whose membership has lapsed. Their record stays theirs:
 * they can read it, export it, print it, and delete it. Adding to it needs an
 * active membership. Instrument voice, no guilt.
 */
export function ReadOnlyBanner() {
  return (
    <div className="sos-card sos-vault__readonly" role="status">
      <p className="sos-kicker">Read-only</p>
      <p className="sos-note" style={{ margin: 0 }}>
        Membership inactive. Your protocols stay readable, printable and
        exportable, and you can delete them. Adding to them needs an active
        membership. <Link href="/vault/account">Account</Link>
      </p>
    </div>
  );
}
