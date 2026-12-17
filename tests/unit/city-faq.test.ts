import { describe, expect, it } from "vitest";
import { citySpecificFaq, type Poi } from "@/lib/nearme";

function poi(partial: Partial<Poi> & Pick<Poi, "id" | "n" | "z">): Poi {
  return {
    k: "trt",
    a: "1 MAIN",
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

describe("citySpecificFaq", () => {
  const houston = citySpecificFaq({
    kind: "trt",
    city: "Houston",
    state: "TX",
    mii: 48,
    medianMii: 45,
    pois: [
      poi({ id: "1", n: "Urology practice", z: "77030" }),
      poi({ id: "2", n: "Urology practice", z: "77030" }),
      poi({ id: "3", n: "Endocrinology practice", z: "77024" }),
      poi({ id: "4", n: "SOME CLINIC", z: "77030" }),
    ],
  });

  it("answers from the city's specialty, zip, and density", () => {
    expect(houston).toHaveLength(3);
    expect(houston[0]?.a).toContain("Urology Practice");
    expect(houston[0]?.a).toContain("2 of 3");
    expect(houston[1]?.a).toContain("77030");
    expect(houston[1]?.a).toContain("3 of 4");
    expect(houston[2]?.a).toContain("above the national median");
    expect(houston[2]?.a).toContain("48 of 100");
  });

  it("does not share a full set with another city", () => {
    const dallas = citySpecificFaq({
      kind: "trt",
      city: "Dallas",
      state: "TX",
      mii: 40,
      medianMii: 45,
      pois: [poi({ id: "9", n: "Endocrinology practice", z: "75201", c: "Dallas" })],
    });
    expect(houston.map((f) => f.q + f.a).join("\n")).not.toBe(dallas.map((f) => f.q + f.a).join("\n"));
    expect(dallas[2]?.a).toContain("below the national median");
  });
});
