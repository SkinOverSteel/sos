"use client";

import { useReportWebVitals } from "next/web-vitals";
import { vitalGrade } from "@/lib/vitals";
import { useEffect } from "react";
import { Analytics } from "@vercel/analytics/next";
import { canTrackPath, filterAnalytics, sanitizeAnalyticsProps } from "@/lib/analytics";
import { track } from "@vercel/analytics";

// Only editorial link metadata. Never forward arbitrary data-track-* fields.
const linkFields = new Set(["trackCategory", "trackFrom", "trackLab", "trackProvider",
  "trackReferral", "trackTarget", "trackVariant"]);

function reportVital({name,value}: {name:string; value:number}) {
  const navigation = performance.getEntriesByType("navigation")[0];
  if (!navigation) return;
  const data = vitalGrade(name, value, new URL(navigation.name).pathname, location.pathname);
  if (data) track("web_vital", data);
}

export function TrackClicks() {
  useReportWebVitals(reportVital);
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const el = (e.target as Element | null)?.closest?.("[data-track]") as HTMLElement | null;
      if (!el || !canTrackPath(window.location.pathname)) return;
      const name = el.dataset.track;
      if (!name) return;
      const props: Record<string, string> = { page: window.location.pathname };
      for (const [k, v] of Object.entries(el.dataset)) {
        if (linkFields.has(k) && v != null) {
          props[k.slice(5).toLowerCase()] = v;
        }
      }
      track(name, { ...props, ...sanitizeAnalyticsProps({ scenario: el.dataset.trackScenario }) });
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return <Analytics beforeSend={filterAnalytics} />;
}
