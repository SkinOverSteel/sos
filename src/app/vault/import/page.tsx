import { accountScope } from "@/lib/vault/session-control";
import type { Metadata } from "next";
import { ImportFromBrowser } from "@/components/vault/ImportFromBrowser";
import { requireMember } from "@/lib/vault/viewer";

export const metadata: Metadata = { title: "Save browser log" };

export default async function ImportPage() {
  const viewer = await requireMember();
  return (
    <div className="sos-vault__stack" style={{ maxWidth: "720px" }}>
      <div>
        <p className="sos-kicker">Save to Vault</p>
        <h1>Bring over this browser&apos;s log</h1>
      </div>
      <ImportFromBrowser scope={accountScope(viewer.id)} />
    </div>
  );
}
