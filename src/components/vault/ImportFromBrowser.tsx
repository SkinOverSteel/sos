"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { importLocalLog } from "@/app/vault/actions";
import { localLogRepo } from "@/lib/log-repo/local";
import { saveLocalToVault, type SaveToVaultResult } from "@/lib/log-repo/save-to-vault";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";

const noop = () => () => {};

/**
 * "Save to Vault": moves this browser's anonymous log (sos.log.v1) into the
 * member's account as a new protocol, then deletes the browser copy, but
 * only once the server has confirmed the write (see saveLocalToVault). A
 * failed save leaves the browser copy exactly as it was.
 *
 * `compact`: the dashboard's detection prompt. Renders nothing unless this
 * browser actually holds a log.
 */
export function ImportFromBrowser({ scope, compact = false }: { scope: string; compact?: boolean }) {
  const ready = useSyncExternalStore(noop, () => true, () => false);
  const [result, setResult] = useState<SaveToVaultResult | null>(null);
  const [pending, setPending] = useState(false);

  if (!ready) return compact ? null : <p className="sos-q-num">Reading this browser&apos;s log…</p>;

  if (result?.ok) {
    return (
      <div className="sos-card">
        <p className="sos-vault__ok" role="status">
          {result.created ? "Saved to your Vault." : "Already in your Vault."}
        </p>
        <p className="sos-note sos-vault__hint">
          {result.cleared
            ? "The copy in this browser has been deleted; your account holds it now."
            : "The browser copy may still be here. Check the saved protocol and the local Log before clearing anything."}
        </p>
        <div className="sos-vault__row" style={{ marginTop: "12px" }}>
          <Link href={`/vault/protocols/${result.protocolId}`} className="sos-btn sos-btn--primary">Open the protocol</Link>
        </div>
      </div>
    );
  }

  const log = localLogRepo.load();

  if (!log) {
    if (compact) return null;
    const raw = localLogRepo.readRaw();
    if (raw !== null) {
      return (
        <ErrorState className="sos-vault__error">
          {raw === undefined
            ? "Browser storage is unavailable. Check your privacy settings and reload."
            : "The saved log could not be read. Keep the browser data intact while you check your backup."}
        </ErrorState>
      );
    }
    return (
      <EmptyState>
        <p className="sos-note">
          No log found in this browser. Logs are saved per browser, so open this
          page in the browser where you kept it, or <Link href="/vault">start a protocol</Link>.
        </p>
      </EmptyState>
    );
  }

  return (
    <div className="sos-card">
      {compact && <p className="sos-kicker">Found in this browser</p>}
      <p className="sos-vault__meta">
        1 log · started {log.baseline.date} · {log.checkins.length} check-in{log.checkins.length === 1 ? "" : "s"}
        {log.outcome ? " · closed" : ""}
      </p>
      <p className="sos-note">
        Save it to your account as a new protocol. Your intervention name, the
        regimen you recorded, and the prescriber are combined into one
        free-text field, exactly as you typed them. {log.labHistory?.length
          ? "Lab history stays on this device. We keep the browser copy so you can still access it. Notes are included in the transfer."
          : "Once your account has it, we try to remove the unchanged browser copy."}
      </p>
      <button
        type="button"
        className="sos-btn sos-btn--primary"
        disabled={pending}
        onClick={async () => {
          setPending(true);
          try {
            setResult(await saveLocalToVault(localLogRepo, importLocalLog.bind(null, scope)));
          } finally {
            setPending(false);
          }
        }}
      >
        {pending ? "Saving…" : "Save to Vault"}
      </button>
      {result && !result.ok && <ErrorState className="sos-vault__error">{result.error}</ErrorState>}
    </div>
  );
}
