import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import {
  CATEGORY_ORDER, STRONG_POINTS, TOTAL_POINTS, TRUST_CRITERIA, hasReferralListings, placeIn, providerGrade,
  providerLink, providers, rankedByCategory, trustPoints, type Provider,
} from "@/lib/providers";

const listing = (name: string, met: number, extra: Partial<Provider> = {}): Provider => ({
  ...providers[0], slug: name, name, criteria: Object.fromEntries(TRUST_CRITERIA.map((c, i) => [c.key, i < met])), ...extra,
});

it("grades by the published point rule", () => {
  expect(TOTAL_POINTS).toBe(13);
  for (const p of providers) expect(providerGrade(p).startsWith("A")).toBe(trustPoints(p) >= STRONG_POINTS);
});

it("tied providers share a place and the next one skips it", () => {
  const list = [listing("a", 5), listing("b", 3), listing("c", 3), listing("d", 1)];
  expect(list.map((p) => placeIn(list, p))).toEqual([
    { place: 1, tied: false }, { place: 2, tied: true }, { place: 2, tied: true }, { place: 4, tied: false },
  ]);
});

it("a paid relationship changes the label and nothing else", () => {
  const free = listing("a", 3);
  const paid = { ...free, affiliate: true, affiliateUrl: "https://example.com/?ref=1" };
  expect([trustPoints(paid), providerGrade(paid)]).toEqual([trustPoints(free), providerGrade(free)]);
  expect(providerLink(paid)).toMatchObject({ isReferral: true, rel: expect.stringContaining("sponsored") });
  // The directory and /disclosure say no provider pays us. Update both if this changes.
  expect(hasReferralListings()).toBe(false);
});

it("every listing shows a real check date and sourced regulator actions", () => {
  const day = /^\d{4}-\d{2}-\d{2}$/;
  for (const p of CATEGORY_ORDER.flatMap(rankedByCategory)) {
    expect(p.linkChecked, p.name).toMatch(day);
    expect(Date.parse(p.linkChecked!)).toBeLessThanOrEqual(Date.now());
    const dates = (p.record ?? []).map((r) => r.date);
    expect(dates).toEqual([...dates].sort().reverse());
    for (const r of p.record ?? []) expect(new URL(r.url).hostname, p.name).toMatch(/\.gov$/);
  }
});

it("articles on investigational compounds never hand off to the directory", () => {
  for (const slug of ["retatrutide", "atx-304", "wolverine-blend"]) {
    expect(readFileSync(`src/app/learn/${slug}/page.tsx`, "utf8"), slug).not.toContain('"/directory');
  }
});
