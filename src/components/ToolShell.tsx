import Link from "next/link";
import type { ReactNode } from "react";
import { ToolIcon } from "@/components/ToolIcon";
import { liveTools } from "@/lib/tools";

export type ToolShellId =
  | (typeof liveTools)[number]["slug"]
  | "log";

const PEERS: { id: ToolShellId; href: string; label: string }[] = [
  ...liveTools.map((t) => ({
    id: t.slug as ToolShellId,
    href: `/tools/${t.slug}`,
    label: t.title,
  })),
  { id: "log", href: "/log", label: "The Log" },
];

export type ToolShellProps = {
  /** Current tool (or `log`) — excluded from the peer rail. */
  slug: ToolShellId;
  /** Visible H1 when chrome is on. */
  title?: ReactNode;
  /** Breadcrumb current-page label when it differs from the H1. */
  crumb?: string;
  /** Kicker kind (Self-assessment, Calculator, …). Required with chrome. */
  kind?: string;
  children: ReactNode;
  /**
   * Full tool chrome (breadcrumb + kicker + title). Log keeps HubLead and
   * passes `chrome={false}` so it only shares the peer rail + exit.
   */
  chrome?: boolean;
  /** Extra class on the outer container (e.g. sos-log-page). */
  className?: string;
};

/**
 * Shared instrument shell: breadcrumb, Tools · kind kicker, title, peer rail
 * (the other five instruments), and an All tools → exit. Spacing comes from
 * --sos-tool-* tokens / .sos-tool-* classes — do not reintroduce the old
 * inline breadcrumb style object on tool pages.
 */
export function ToolShell({
  slug,
  title,
  crumb,
  kind,
  children,
  chrome = true,
  className,
}: ToolShellProps) {
  if (chrome && (kind == null || title == null)) {
    throw new Error("ToolShell: kind and title are required when chrome is on.");
  }

  const peers = PEERS.filter((p) => p.id !== slug);
  const crumbLabel =
    crumb ?? (typeof title === "string" ? title : title != null ? String(title) : "");

  return (
    <div className={["sos-container", chrome && slug !== "log" && "tool-workspace", className].filter(Boolean).join(" ")}>
      {chrome ? (
        <>
          <nav aria-label="Breadcrumb" className="sos-tool-crumb">
            <ol className="sos-tool-crumb__list">
              <li>
                <Link prefetch={false} href="/" className="sos-tool-crumb__link">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">›</li>
              <li>
                <Link prefetch={false} href="/tools" className="sos-tool-crumb__link">
                  Tools
                </Link>
              </li>
              <li aria-hidden="true">›</li>
              <li aria-current="page" className="sos-tool-crumb__here">
                {crumbLabel}
              </li>
            </ol>
          </nav>

          <p className="sos-kicker sos-tool-kicker">
            <ToolIcon slug={String(slug)} className="instrument-mark" />
            Tools · <b>{kind}</b>
          </p>
          <h1 className="sos-h1 sos-tool-title">{title}</h1>
        </>
      ) : null}

      {children}

      <nav aria-label="All tools" className="sos-tool-peers">
        <p className="sos-kicker sos-tool-peers__label">All tools</p>
        <div className="sos-tool-peers__list">
          {peers.map((p) => (
            <Link prefetch={false} key={p.id} href={p.href} className="sos-chip">
              {p.label}
            </Link>
          ))}
        </div>
      </nav>

      <p className="sos-tool-exit">
        <Link prefetch={false} href="/tools" className="sos-home__more">
          All tools →
        </Link>
      </p>
    </div>
  );
}
