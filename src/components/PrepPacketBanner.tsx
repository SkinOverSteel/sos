"use client";

import Link from "next/link";
import { ErrorState } from "@/components/ErrorState";

export type SaveStatus = "idle" | "saved" | "failed";

type Props = {
  status: SaveStatus;
  label?: string;
  logBaseline?: boolean;
};

export function PrepPacketBanner({
  status,
  logBaseline,
  label = "Added to your Clinician Prep Packet",
}: Props) {
  if (status === "idle") return null;
  if (status === "failed") {
    return (
      <ErrorState tone="storage" className="no-print">
        This browser couldn’t save the update to your Prep Packet. Any earlier
        copy may be out of date. Print the current summary before leaving.
      </ErrorState>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[var(--journal-radius)] border border-[var(--sos-line)] bg-e1 px-4 py-3 text-sm"
    >
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="sos-packet__dot"
        />
        <span>
          <strong>{label}</strong> — saved locally on this device.
        </span>
      </div>
      <Link
        href="/prep-packet"
        className="text-copper font-semibold underline underline-offset-4"
      >
        Review or add more items →
      </Link>
      {logBaseline && (
        <Link prefetch={false} href="/log" className="text-copper font-semibold underline underline-offset-4">
          Review for a Log baseline →
        </Link>
      )}
    </div>
  );
}
