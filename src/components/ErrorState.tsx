import type { CSSProperties, ReactNode } from "react";

export type ErrorStateProps = {
  children: ReactNode;
  /**
   * `emergency` — vault form errors (sos-emergency).
   * `signal` — instrument copper alerts (Near me).
   * `storage` — sos-log-storage-warning banners.
   * `note` — bare role=alert; caller supplies classes (Log importError).
   */
  tone?: "emergency" | "signal" | "storage" | "note";
  className?: string;
  /** Layout-only overrides (e.g. flexBasis on Near me). */
  style?: CSSProperties;
  /** Storage draft bars need a div for nested buttons. */
  as?: "p" | "div";
};

const TONE_CLASS: Record<NonNullable<ErrorStateProps["tone"]>, string> = {
  emergency: "sos-error sos-error--emergency",
  signal: "sos-error sos-error--signal",
  storage: "sos-error sos-error--storage sos-log-storage-warning",
  note: "",
};

/**
 * Inline or banner error. Always exposes role="alert". Metrics live on
 * --sos-error-* tokens; vault keeps sos-vault__error as a compatibility alias.
 */
export function ErrorState({
  children,
  tone = "emergency",
  className,
  style,
  as,
}: ErrorStateProps) {
  const Tag = as ?? "p";
  const classes = [TONE_CLASS[tone], className].filter(Boolean).join(" ");
  return (
    <Tag className={classes || undefined} role="alert" style={style}>
      {children}
    </Tag>
  );
}
