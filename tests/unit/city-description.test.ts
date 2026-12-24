import { describe, expect, it } from "vitest";
import { CITIES, nationalMedianCityMii } from "@/lib/nearme-cities";
import { cityListingDescription } from "@/lib/nearme";
import { SEO_LIMITS } from "@/lib/page-metadata";

describe("city listing descriptions", () => {
  const median = nationalMedianCityMii();
  const rows = CITIES.flatMap((c) => c.pages.map((kind) => ({
    kind, c,
    d: cityListingDescription({
      label: kind === "trt" ? "TRT clinics" : "GLP-1 care", city: c.city, state: c.state, mii: c.mii, medianMii: median,
    }),
  })));

  it("fits 110-160 chars for every city with a page", () => {
    const bad = rows.filter(({ d }) => d.length < SEO_LIMITS.descMin || d.length > SEO_LIMITS.descMax)
      .map(({ c, kind, d }) => `${c.city}, ${c.state} ${kind} (${d.length}): ${d}`);
    expect(bad).toEqual([]);
  });

  it("is unique per page, so city pages stop sharing one snippet", () => {
    const seen = new Set<string>();
    const dupes = rows.filter(({ d }) => (seen.has(d) ? true : (seen.add(d), false))).map(({ d }) => d);
    expect(dupes).toEqual([]);
  });

  it("matches the density FAQ's side of the median", () => {
    const above = rows.find(({ c }) => c.mii > median)!;
    expect(above.d).toContain("above the national median");
  });
});
