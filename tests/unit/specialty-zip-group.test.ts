import { describe, expect, it } from "vitest";
import {
  groupSpecialtyOnlyByZip,
  isSpecialtyOnlyName,
  type Poi,
} from "@/lib/nearme";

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

describe("isSpecialtyOnlyName", () => {
  it("matches ETL placeholders and leaves named practices alone", () => {
    expect(isSpecialtyOnlyName("Urology practice")).toBe(true);
    expect(isSpecialtyOnlyName("GLP-1 prescribing practice")).toBe(true);
    expect(isSpecialtyOnlyName("CYPRESS FAMILY PRACTICE PA")).toBe(false);
    expect(isSpecialtyOnlyName("Baylor College Of Medicine")).toBe(false);
  });
});

describe("groupSpecialtyOnlyByZip", () => {
  it("groups by specialty and zip and keeps every row", () => {
    const groups = groupSpecialtyOnlyByZip([
      poi({ id: "1", n: "Urology practice", a: "1 MAIN", z: "77030", cf: 0.9 }),
      poi({ id: "2", n: "Urology practice", a: "2 MAIN", z: "77030", cf: 0.7 }),
      poi({ id: "3", n: "Endocrinology practice", a: "3 MAIN", z: "77030", cf: 0.8 }),
      poi({ id: "4", n: "Urology practice", a: "4 MAIN", z: "77002", cf: 0.6 }),
    ]);
    expect(groups).toHaveLength(3);
    expect(groups.map((g) => g.key)).toEqual([
      "endocrinology practice|77030",
      "urology practice|77002",
      "urology practice|77030",
    ]);
    const uro77030 = groups.find((g) => g.key === "urology practice|77030")!;
    expect(uro77030.rows).toHaveLength(2);
    expect(uro77030.rows.map((r) => r.id)).toEqual(["1", "2"]);
    expect(groups.reduce((n, g) => n + g.rows.length, 0)).toBe(4);
  });

  it("keeps rows with an empty zip in one bucket per specialty", () => {
    const groups = groupSpecialtyOnlyByZip([
      poi({ id: "a", n: "Urology practice", a: "1 MAIN", z: "" }),
      poi({ id: "b", n: "Urology practice", a: "2 MAIN", z: "  " }),
    ]);
    expect(groups).toHaveLength(1);
    expect(groups[0]!.rows).toHaveLength(2);
  });
});
