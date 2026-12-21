import { describe, expect, it } from "vitest";
import { cityListingCopy, pageMetadata, seoProblems, TITLE_SUFFIX } from "@/lib/page-metadata";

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

describe("city listing copy", async () => {
  const { CITIES } = await import("@/lib/nearme-cities");
  const { STATES } = await import("@/lib/nearme");
  const stateName = (st: string) => STATES.find((s) => s.code === st)?.name ?? st;
  // Worst-case count string from honestListingCount.
  const counts = ["1 clinic listed", "9999 clinics listed, 999 specialist practices"];
  it("fits every eligible city, both kinds, short and long counts", () => {
    const failures: string[] = [];
    for (const c of CITIES) for (const kind of c.pages) for (const count of counts) {
      const label = kind === "trt" ? "TRT clinics" : "GLP-1 prescribers";
      const { title, description } = cityListingCopy({ label, city: c.city, state: c.state, stateName: stateName(c.state), count });
      const p = seoProblems(title + TITLE_SUFFIX, description);
      if (p.length) failures.push(`${c.city}, ${c.state} ${kind}: ${p.join("; ")} | ${title}`);
    }
    expect(failures).toEqual([]);
  });
});
