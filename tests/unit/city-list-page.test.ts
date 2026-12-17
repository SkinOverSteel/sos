import { describe, expect, it } from "vitest";
import {
  CITY_LIST_PAGE_SIZE,
  cityListPageCount,
  cityListPageHref,
  parseCityListPage,
  sliceCityListPage,
} from "@/lib/nearme";

describe("city list pagination", () => {
  it("treats a missing page as page 1 and rejects junk", () => {
    expect(parseCityListPage(undefined)).toBe(1);
    expect(parseCityListPage("2")).toBe(2);
    expect(parseCityListPage("0")).toBeNull();
    expect(parseCityListPage("01")).toBeNull();
    expect(parseCityListPage("2.5")).toBeNull();
    expect(parseCityListPage(["2", "3"])).toBeNull();
  });

  it("splits named rows into pages of 25 and keeps page 1 on the bare URL", () => {
    expect(CITY_LIST_PAGE_SIZE).toBe(25);
    expect(cityListPageCount(93)).toBe(4);
    expect(cityListPageCount(25)).toBe(1);
    expect(cityListPageCount(0)).toBe(1);
    expect(cityListPageHref("/trt/tx/houston", 1)).toBe("/trt/tx/houston");
    expect(cityListPageHref("/trt/tx/houston", 2)).toBe("/trt/tx/houston?page=2");
    const rows = Array.from({ length: 93 }, (_, i) => i + 1);
    expect(sliceCityListPage(rows, 1)).toEqual(rows.slice(0, 25));
    expect(sliceCityListPage(rows, 2)[0]).toBe(26);
    expect(sliceCityListPage(rows, 4)).toEqual(rows.slice(75));
  });
});
