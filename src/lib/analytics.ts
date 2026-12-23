import { track, type BeforeSend } from "@vercel/analytics";
import { isKnownScenarioId } from "@/lib/scenarios";

export type SafeAnalyticsEvent =
  | "tool_launched"
  | "calculator_calculated"
  | "estimate_pinned"
  | "cost_compared"
  | "directory_filter_changed"
  | "partner_link_clicked";

const ALLOWED_EVENTS = new Set<SafeAnalyticsEvent>([
  "tool_launched",
  "calculator_calculated",
  "estimate_pinned",
  "cost_compared",
  "directory_filter_changed",
  "partner_link_clicked",
]);

// Exclude sensitive surfaces even when a shared navigation link is clicked.
export function canTrackPath(path: string): boolean {
  if (path.includes("%") || path.includes("//")) return false;
  return !/^\/(log|vault|prep-packet|support|near-me|map|tools\/(appointment-sheet|erectile-function-score))(\/|$)/i.test(path);
}

export const filterAnalytics: BeforeSend = (event) => {
  try {
    const url = new URL(event.url, window.location.origin);
    if (url.origin !== window.location.origin || !canTrackPath(url.pathname)
      || !canTrackPath(window.location.pathname)) return null;
    return { ...event, url: url.origin + url.pathname };
  } catch {
    return null;
  }
};

export type SafeAnalyticsProps = Record<string, string | boolean>;

export function sanitizeAnalyticsProps(
  raw?: Record<string, unknown>
): SafeAnalyticsProps {
  const clean: SafeAnalyticsProps = {};
  if (raw?.tool === "free-testosterone" || raw?.tool === "treatment-cost") {
    clean.tool = raw.tool;
  }
  if (typeof raw?.scenario === "string" && isKnownScenarioId(raw.scenario)) {
    clean.scenario = raw.scenario.trim().toLowerCase();
  }
  return clean;
}

export function trackSafeEvent(
  event: SafeAnalyticsEvent,
  props?: Record<string, unknown>
): void {
  if (!ALLOWED_EVENTS.has(event)) return;
  const safeProps = sanitizeAnalyticsProps(props);
  if (typeof window === "undefined" || !canTrackPath(window.location.pathname)) return;
  try {
    track(event, safeProps);
  } catch {
    // Never break UI on analytics failure
  }
}
