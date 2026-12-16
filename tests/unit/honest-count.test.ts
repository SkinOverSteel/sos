import { describe, expect, it } from "vitest";
import { cityListingCounts, densityBandLabel, honestListingCount, type Poi } from "@/lib/nearme";

function poi(partial: Partial<Poi> & Pick<Poi, "id" | "n" | "a" | "z">): Poi {
  return {
    k: "trt",
    c: "Houston",
    st: "TX",
    lat: 29.7,
    lon: -95.4,
    s: "npi",
    cf: 0.8,
    t: [],
    h: "872a",
    m: "houston",
    ...partial,
  };
}

describe("honestListingCount", () => {
  it("names clinics and specialist practices separately", () => {
    expect(honestListingCount(93, 160)).toBe("93 clinics listed, 160 specialist practices");
    expect(honestListingCount(1, 1)).toBe("1 clinic listed, 1 specialist practice");
    expect(honestListingCount(4, 0)).toBe("4 clinics listed");
  });
});

describe("densityBandLabel", () => {
  it("spells the band and the score out of 100", () => {
    expect(densityBandLabel(48)).toBe("thin — 48 of 100");
    expect(densityBandLabel(80)).toBe("dense — 80 of 100");
  });
});

describe("cityListingCounts", () => {
  it("counts deduped named clinics and leaves specialty-only rows out of the clinic total", () => {
    const counts = cityListingCounts([
      poi({ id: "1", n: "BAYLOR COLLEGE OF MEDICINE", a: "1 MAIN", z: "77030" }),
      poi({ id: "2", n: "BAYLOR COLLEGE OF MEDICINE", a: "2 MAIN", z: "77030" }),
      poi({ id: "3", n: "OTHER CLINIC", a: "3 MAIN", z: "77002" }),
      poi({ id: "4", n: "Urology practice", a: "4 MAIN", z: "77030" }),
      poi({ id: "5", n: "Endocrinology practice", a: "5 MAIN", z: "77030" }),
    ]);
    expect(counts).toEqual({ clinics: 2, specialists: 2 });
  });
});
