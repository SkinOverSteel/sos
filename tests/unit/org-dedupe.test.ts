import { describe, expect, it } from "vitest";
import { groupPoisByOrg, normalizeOrgName, type Poi } from "@/lib/nearme";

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

describe("normalizeOrgName", () => {
  it("case-folds and strips punctuation so PA variants match", () => {
    expect(normalizeOrgName("DCOA PHYSICIAN ASSOCIATES, P.A.")).toBe(
      normalizeOrgName("DCOA PHYSICIAN ASSOCIATES, PA"),
    );
    expect(normalizeOrgName("BAYLOR COLLEGE OF MEDICINE")).toBe("baylor college of medicine");
  });
});

describe("groupPoisByOrg", () => {
  it("collapses same org at different addresses and reports location count", () => {
    const groups = groupPoisByOrg([
      poi({ id: "1", n: "BAYLOR COLLEGE OF MEDICINE", a: "6620 MAIN ST", z: "77030", cf: 0.9 }),
      poi({ id: "2", n: "BAYLOR COLLEGE OF MEDICINE", a: "7200 CAMBRIDGE ST", z: "77030", cf: 0.7 }),
      poi({ id: "3", n: "OTHER CLINIC", a: "1 MAIN", z: "77002", cf: 0.5 }),
    ]);
    expect(groups).toHaveLength(2);
    const baylor = groups.find((g) => g.key === "baylor college of medicine")!;
    expect(baylor.locations).toHaveLength(2);
    expect(baylor.primary.id).toBe("1");
    expect(groups.map((g) => g.key).sort()).toEqual(["baylor college of medicine", "other clinic"]);
  });

  it("dedupes identical address rows under one org", () => {
    const groups = groupPoisByOrg([
      poi({ id: "a", n: "SAME", a: "1 Main", z: "77002", cf: 0.6 }),
      poi({ id: "b", n: "SAME", a: "1 MAIN", z: "77002", cf: 0.9 }),
    ]);
    expect(groups).toHaveLength(1);
    expect(groups[0]!.locations).toHaveLength(1);
    expect(groups[0]!.primary.id).toBe("b");
  });
});
