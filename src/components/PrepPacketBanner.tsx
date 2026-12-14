"use client";

import Link from "next/link";

type Props = {
  visible: boolean;
  label?: string;
};

export function PrepPacketBanner({
  visible,
  label = "Added to your Clinician Prep Packet",
}: Props) {
  if (!visible) return null;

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
    </div>
  );
}
