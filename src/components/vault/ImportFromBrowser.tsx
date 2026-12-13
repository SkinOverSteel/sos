"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { importLocalLog, type ImportResult } from "@/app/vault/actions";
import { LOG_STORAGE_KEY, clearLog, loadLog } from "@/lib/log";

const noop = () => () => {};

/**
 * "Save to Vault": copies this browser's anonymous log (sos.log.v1) into the
 * member's account as a new protocol. The browser copy is left untouched
 * until the member chooses to delete it, so the free Log keeps working
 * exactly as before and nothing is lost if the import fails.
 */
export function ImportFromBrowser() {
  const ready = useSyncExternalStore(noop, () => true, () => false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [pending, setPending] = useState(false);
  const [cleared, setCleared] = useState(false);

  if (!ready) return <p className="sos-q-num">Reading this browser&apos;s log…</p>;
  const log = loadLog();

  if (result?.ok) {
    return (
      <div className="sos-card">
        <p className="sos-vault__ok" role="status">Saved to your Vault.</p>
        <div className="sos-vault__row" style={{ marginTop: "12px" }}>
          <Link href={`/vault/protocols/${result.protocolId}`} className="sos-btn sos-btn--primary">Open the protocol</Link>
          {cleared ? (
            <span className="sos-vault__meta">Browser copy deleted</span>
          ) : (
            <button
              type="button"
              className="sos-btn sos-btn--ghost"
              onClick={() => {
                clearLog();
                setCleared(true);
              }}
            >
              Delete the copy in this browser
            </button>
          )}
        </div>
        <p className="sos-note sos-vault__hint">
          Keeping both is fine; they won&apos;t sync. On a shared device, delete the browser copy.
        </p>
      </div>
    );
  }

  if (!log) {
    return (
      <div className="sos-card">
        <p className="sos-note">
          No log found in this browser. Logs are saved per browser, so open this
          page in the browser where you kept it, or <Link href="/vault">start a protocol</Link>.
        </p>
      </div>
    );
  }

  return (
    <div className="sos-card">
      <p className="sos-vault__meta">
        Found · started {log.baseline.date} · {log.checkins.length} check-in{log.checkins.length === 1 ? "" : "s"}
        {log.outcome ? " · closed" : ""}
      </p>
      <p className="sos-note">
        This copies the log into your account as a new protocol. Your
        intervention name, the regimen you recorded, and the prescriber are
        combined into one free-text field, exactly as you typed them.
      </p>
      <button
        type="button"
        className="sos-btn sos-btn--primary"
        disabled={pending}
        onClick={async () => {
          setPending(true);
          try {
            const raw = window.localStorage.getItem(LOG_STORAGE_KEY) ?? "";
            setResult(await importLocalLog(raw));
          } catch {
            setResult({ ok: false, error: "The import didn't go through. Nothing changed; try again." });
          } finally {
            setPending(false);
          }
        }}
      >
        {pending ? "Saving…" : "Save to Vault"}
      </button>
      {result && !result.ok && <p className="sos-vault__error" role="alert">{result.error}</p>}
    </div>
  );
}
