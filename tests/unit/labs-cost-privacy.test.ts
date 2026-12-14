import { test, vi, expect } from "vitest";
import assert from "node:assert/strict";
import { filterAnalytics, sanitizeAnalyticsProps } from "@/lib/analytics";

test("sanitizeAnalyticsProps strips all PII and clinical values", () => {
  const dirty = {
    tool: "free-testosterone",
    scenario: "high-shbg-low-free-t",
    totalT: 520,
    shbg: 68,
    albumin: 4.3,
    score: 14,
    zip: "78701",
    notes: "private symptom note",
  };
  const clean = sanitizeAnalyticsProps(dirty);
  assert.deepEqual(clean, {
    tool: "free-testosterone",
    scenario: "high-shbg-low-free-t",
  });
  assert.equal("totalT" in clean, false);
  assert.equal("score" in clean, false);
  assert.equal("zip" in clean, false);
  assert.equal("notes" in clean, false);
});

test("allowed keys cannot carry arbitrary text", () => {
  expect(sanitizeAnalyticsProps({ tool: "private", scenario: "unknown", provider: "note" })).toEqual({});
});

test("analytics excludes sensitive routes and strips URL parameters", () => {
  const origin = "https://example.org";
  const location = { origin, pathname: "/" };
  vi.stubGlobal("window", { location });
  try {
    for (const type of ["event", "pageview"] as const) {
      const send = (url: string) => filterAnalytics({ type, url });
      expect(send("/learn?note=private#result")?.url).toBe(origin + "/learn");
      for (const path of ["/log", "/vault/account", "/prep-packet", "/tools/appointment-sheet",
        "/tools/erectile-function-score", "/support", "/map", "/near-me/city", "/%6cog"]) {
        expect(send(path)).toBeNull();
        location.pathname = path;
        expect(send("/learn")).toBeNull();
        location.pathname = "/";
      }
    }
  } finally {
    vi.unstubAllGlobals();
  }
});
