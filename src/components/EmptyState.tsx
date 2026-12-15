import type { ReactNode } from "react";

export type EmptyStateProps = {
  /** Optional title (Log cold start). Omit for note-only / library empties. */
  title?: ReactNode;
  /** Body copy (note, Prose, links). */
  children?: ReactNode;
  /**
   * Optional CTA row. Pass the full actions node (e.g. `.sos-log-actions`) so
   * page CSS keeps targeting the existing class.
   */
  actions?: ReactNode;
  /** Optional alert sibling (Log import failure) — stays a grid child. */
  alert?: ReactNode;
  /**
   * `card` — sos-card (Log).
   * `deep` — sos-card sos-card--deep (Library).
   * `inline` — no card chrome; just the body (vault / near-me notes).
   */
  variant?: "card" | "deep" | "inline";
  /** Keep surface hooks (sos-log-empty, sos-lib__empty) for page CSS + e2e. */
  className?: string;
};

/**
 * Collection / cold-start empty. Spacing comes from --sos-empty-* tokens and
 * existing surface classes — do not restyle per call site.
 */
export function EmptyState({
  title,
  children,
  actions,
  alert,
  variant = "card",
  className,
}: EmptyStateProps) {
  const surface =
    variant === "inline"
      ? undefined
      : variant === "deep"
        ? "sos-card sos-card--deep"
        : "sos-card";
  const classes = [surface, className].filter(Boolean).join(" ");

  const body = title ? (
    <div className="sos-empty__copy">
      <h2 className="sos-empty__title">{title}</h2>
      {children}
    </div>
  ) : (
    children
  );

  if (variant === "inline") {
    return className ? (
      <div className={className}>
        {body}
        {actions}
        {alert}
      </div>
    ) : (
      <>
        {body}
        {actions}
        {alert}
      </>
    );
  }

  return (
    <div className={classes}>
      {body}
      {actions}
      {alert}
    </div>
  );
}
