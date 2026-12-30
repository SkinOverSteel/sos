import { test, expect } from "@playwright/test";

/**
 * Brand-voice copy lint (CLAUDE.md, "Voice"). Walks the sitemap and reads
 * each page's visible text.
 *
 * Two tiers, because the library quotes research, clinical terms, and the
 * marketing claims it debunks ("not a cure", "no sterility guarantee", "the
 * key to manhood"):
 *  - Everywhere: the page returns 200 and keeps the support link in the
 *    header (hard line 4).
 *  - Instrument surfaces (home, tools, Log, support, directory, methodology,
 *    about, near-me, map): the UI never says "performance", "manhood", "cure", "guarantee",
 *    or "hack" as a noun. Articles and the library hub are prose and exempt;
 *    their voice is reviewed by a person, not a regex. The /trt and /glp1
 *    city pages print registry business names verbatim, so they are exempt too.
 *    The author index prints article titles, including titles that use a
 *    clinical term the instrument surfaces avoid.
 *
 * Hard line 4: the support link is in the header of every page.
 */

const INSTRUMENT = [
  /\bperformance\b/i,
  /\bmanhood\b/i,
  /\bcure[ds]?\b/i,
  /\bguarantee[ds]?\b/i,
  /\ba hack\b/i,
  /\bhacks\b/i,
];

function isInstrumentSurface(path: string): boolean {
  if (path.startsWith("/trt/") || path.startsWith("/glp1/")) return false; // third-party business names are data
  if (path.startsWith("/authors/") || path === "/updates" || path === "/series") return false; // the index prints article titles
  return path !== "/learn" && !path.startsWith("/learn/") && path !== "/privacy";
}

test("every page keeps the brand voice and the support link", async ({ page, request }) => {
  // One test walks every URL in the sitemap. The national city pages make
  // that thousands, so the walk samples: every non-city page, plus a slice
  // of the city pages (they share one template; the sample catches regressions).
  test.setTimeout(600_000);
  const xml = await (await request.get("/sitemap.xml")).text();
  const all = [...xml.matchAll(/<loc>https?:\/\/[^/]+(\/[^<]*)?<\/loc>/g)].map((m) => m[1] || "/");
  expect(all.length).toBeGreaterThan(40);
  const isCity = (p: string) => /^\/(trt|glp1)\/[a-z]{2}\//.test(p);
  const cityPages = all.filter(isCity);
  const paths = [...all.filter((p) => !isCity(p)), ...cityPages.filter((_, i) => i % Math.max(1, Math.ceil(cityPages.length / 40)) === 0)];

  const failures: string[] = [];
  for (const path of paths) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(200);

    const text = await page.locator("body").innerText();
    for (const re of isInstrumentSurface(path) ? INSTRUMENT : []) {
      const m = text.match(re);
      if (m) failures.push(`${path}: "${m[0]}"`);
    }

    if (/strong support/i.test(text)) failures.push(`${path}: abbreviated grade definition`);
    if (await page.locator(".night-story").count()) {
      const query = (await page.title()).replace(/ \| Skin Over Steel$/, "");
      await expect(page.locator(".feature .query-kicker")).toHaveText(query);
      await expect(page.locator(".feature .query-kicker + h1")).toHaveCount(1);
      await expect(page.locator("span.opening-label")).toHaveText("Editorial opening");
      await expect(page.getByRole("link", {name: "Editorial opening"})).toHaveCount(0);
      await expect(page.locator('.review-strip time + a')).toHaveAttribute("href", "/methodology#who-reviews");
    }

    const support = page.locator("header a[href='/support']");
    if ((await support.count()) === 0) failures.push(`${path}: no support link in header`);
  }
  expect(failures, failures.join("\n")).toEqual([]);
});
