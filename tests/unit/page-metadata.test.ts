import { describe, expect, it } from "vitest";
import { pageMetadata, seoProblems, SITE_CARD, TITLE_SUFFIX } from "@/lib/page-metadata";

describe("pageMetadata", () => {
  it("keeps title and description identical across canonical, OG and Twitter", () => {
    const m = pageMetadata({ title: "Venous leak", description: "d", path: "/learn/venous-leak", type: "article" });
    expect(m.alternates?.canonical).toBe("/learn/venous-leak");
    expect(m.openGraph).toMatchObject({ title: "Venous leak", description: "d", url: "https://skinoversteel.com/learn/venous-leak", type: "article" });
    expect(m.twitter).toMatchObject({ title: "Venous leak", description: "d" });
  });
  it("names the site share image unless the route draws its own card", () => {
    const base = { title: "t", description: "d", path: "/about" };
    expect(pageMetadata(base).openGraph).toMatchObject({ images: [SITE_CARD] });
    // A named image would override the route's opengraph-image.tsx.
    expect(pageMetadata({ ...base, ownCard: true }).openGraph).not.toHaveProperty("images");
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

describe("pageMetadata paths", () => {
  it("rejects an absolute URL as path (it would double the origin in og:url)", () => {
    expect(() => pageMetadata({ title: "t", description: "d", path: "https://skinoversteel.com/x" })).toThrow(/root-relative/);
  });
  it("uses shareTitle for cards and keeps the search title", () => {
    const m = pageMetadata({ title: "Short", description: "d", path: "/x", shareTitle: "Full headline" });
    expect(m.title).toBe("Short");
    expect(m.openGraph?.title).toBe("Full headline");
    expect(m.twitter?.title).toBe("Full headline");
  });
});
