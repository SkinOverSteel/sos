import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import sitemap from "@/app/sitemap";
import { cityMetadata } from "@/components/nearme/CityPage";
import exceptions from "@/data/nearme/search-exceptions.json";
import { CITIES, SEARCH_BAR, citiesToLink, citiesWithPages, cityPath, isSearchable } from "@/lib/nearme-cities";
import { SITE } from "@/lib/site";
// @ts-expect-error plain script without types
import { exceptionsFrom } from "../../scripts/city-search-exceptions.mjs";

vi.mock("server-only", () => ({}));

const KINDS = ["trt", "glp1"] as const;

// The rule is tested at the planned bars, whatever is switched on today.
const live = { ...SEARCH_BAR };
const planned = { trt: 15, glp1: 25 };

describe.each([["live", live], ["planned", planned]])("sitemap and robots tag at the %s bars", (_, bars) => {
  beforeEach(() => void Object.assign(SEARCH_BAR, bars));
  afterEach(() => void Object.assign(SEARCH_BAR, live));

  it("lists a city page in the sitemap exactly when it is indexable", async () => {
    const listed = new Set(sitemap().map((e) => e.url.slice(SITE.url.length)).filter((p) => /^\/(trt|glp1)\//.test(p)));
    const wrong: string[] = [];
    for (const kind of KINDS) for (const c of citiesWithPages(kind)) {
      const robots = (await cityMetadata(kind, c.state, c.slug)).robots;
      if (listed.has(cityPath(kind, c)) !== (robots === undefined)) wrong.push(cityPath(kind, c));
    }
    expect(wrong).toEqual([]);
    expect(listed.size).toBeGreaterThan(0);
  });
});

describe("city pages in search", () => {
  beforeEach(() => void Object.assign(SEARCH_BAR, planned));
  afterEach(() => void Object.assign(SEARCH_BAR, live));

  it("holds the bar, and lets links through on pages below it", async () => {
    const below = citiesWithPages("glp1").find((c) => !isSearchable("glp1", c))!;
    expect(below.named.glp1).toBeLessThan(SEARCH_BAR.glp1);
    for (const page of [1, 2]) {
      expect((await cityMetadata("glp1", below.state, below.slug, page)).robots).toEqual({ index: false, follow: true });
    }
    expect(citiesWithPages("glp1").filter((c) => c.named.glp1 >= SEARCH_BAR.glp1).every((c) => isSearchable("glp1", c))).toBe(true);
  });

  it("links searchable cities first and drops none", () => {
    for (const kind of KINDS) {
      const order = citiesToLink(kind, "TX").map((c) => isSearchable(kind, c));
      expect(order).toHaveLength(citiesWithPages(kind, "TX").length);
      expect(order.lastIndexOf(true)).toBeLessThan(order.includes(false) ? order.indexOf(false) : order.length);
    }
  });

  it("names only real city pages as exceptions", () => {
    const known = new Set(CITIES.flatMap((c) => c.pages.map((k) => cityPath(k, c))));
    expect(exceptions.filter((p) => !known.has(p))).toEqual([]);
  });
});

describe("Search Console exceptions", () => {
  const known = new Set(["/glp1/ga/dalton", "/glp1/nd/fargo", "/trt/tx/waco"]);
  const url = (p: string) => "https://skinoversteel.com" + p;

  it("keeps a page on either minimum and adds up its list pages", () => {
    const csv = ["Top pages,Clicks,Impressions,CTR,Position",
      `${url("/glp1/ga/dalton")},1,3,33%,8`,
      `${url("/glp1/nd/fargo")},0,12,0%,9`,
      `${url("/glp1/nd/fargo?page=2")},0,8,0%,20`,
      `${url("/trt/tx/waco")},0,19,0%,30`,
      `${url("/learn")},50,"1,204",4%,5`].join("\r\n");
    expect(exceptionsFrom([csv], known)).toEqual(["/glp1/ga/dalton", "/glp1/nd/fargo"]);
  });

  it("does not double count overlapping exports, and rejects the wrong file", () => {
    const csv = `Top pages,Clicks,Impressions\n${url("/trt/tx/waco")},0,12`;
    expect(exceptionsFrom([csv, csv], known)).toEqual([]);
    expect(() => exceptionsFrom(["Date,Value\n2027-01-01,3"], known)).toThrow(/Pages\.csv/);
  });
});
