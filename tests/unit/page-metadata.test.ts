import { describe, expect, it } from "vitest";
import { pageMetadata, seoProblems, TITLE_SUFFIX } from "@/lib/page-metadata";

describe("pageMetadata", () => {
  it("keeps title and description identical across canonical, OG and Twitter", () => {
    const m = pageMetadata({ title: "Venous leak", description: "d", path: "/learn/venous-leak", type: "article" });
    expect(m.alternates?.canonical).toBe("/learn/venous-leak");
    expect(m.openGraph).toMatchObject({ title: "Venous leak", description: "d", url: "https://skinoversteel.com/learn/venous-leak", type: "article" });
    expect(m.twitter).toMatchObject({ title: "Venous leak", description: "d" });
  });
});

describe("seoProblems", () => {
  const goodDesc = "x".repeat(140);
  it("passes a title within 60 rendered chars and a 110–160 char description", () => {
    expect(seoProblems("Venous leak" + TITLE_SUFFIX, goodDesc)).toEqual([]);
  });
  it("flags long titles, repeated separators and out-of-range descriptions", () => {
    expect(seoProblems("x".repeat(61), goodDesc)[0]).toMatch(/title: 61/);
    expect(seoProblems("A | B | Skin Over Steel", goodDesc)).toContain("title: more than one ' | ' separator");
    expect(seoProblems("Ok", "short")[0]).toMatch(/< 110/);
    expect(seoProblems("Ok", "x".repeat(161))[0]).toMatch(/> 160/);
    expect(seoProblems("Ok", undefined)).toContain("description: missing");
  });
});
