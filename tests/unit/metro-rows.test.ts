import { expect, test } from "vitest";
import { metroRows } from "@/lib/metro-rows";
import { METROS } from "@/lib/nearme";

test("first 20 national metro scores match the map", () => {
  expect(metroRows.slice(0, 20).map(row => [row.slug, row.mii])).toMatchSnapshot();
  for (const metro of METROS) {
    expect(metroRows.find(row => row.slug === metro.slug)?.mii).toBe(metro.mii_us);
  }
});

test("metro scores do not collapse to a single default", () => {
  expect(new Set(metroRows.map(row => row.mii)).size).toBeGreaterThan(1);
});
