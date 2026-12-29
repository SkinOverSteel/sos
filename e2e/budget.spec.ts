import { test, expect, type Page } from "@playwright/test";

/**
 * Payload budget for the front door. The homepage is static HTML, one CSS
 * file, the fonts, a single room photograph and the framework runtime. Nothing
 * page-specific from elsewhere should ride along: the hex map and the Log
 * tool are split into on-demand chunks precisely so that linking to them
 * from the header does not pull them onto every page.
 */
test("the homepage ships no map or Log code and stays under budget", async ({ page }) => {
  let js = 0;
  const offenders: string[] = [];
  page.on("response", async (res) => {
    const u = new URL(res.url());
    if (u.hostname !== "localhost" || !(res.headers()["content-type"] ?? "").includes("javascript")) return;
    const body = await res.body().catch(() => Buffer.alloc(0));
    js += body.length;
    const text = body.toString("utf8");
    if (/cellToBoundary|latLngToCell/.test(text)) offenders.push(`${u.pathname} carries the hex geometry library`);
    // The lazy loaders themselves are a few KB and name the module; the
    // tools they load are tens of KB. Only a real tool chunk is an offender.
    if (body.length > 20 * 1024 && /LogTool|HexMap/.test(text)) offenders.push(`${u.pathname} carries a tool chunk`);
  });
  await page.goto("/");
  await page.mouse.wheel(0, 8000);
  await page.waitForLoadState("networkidle");
  expect(offenders, offenders.join("\n")).toEqual([]);
  // Framework runtime (react-dom + next client) is ~400 KB uncompressed; the
  // budget leaves room for small shared chunks, not for a tool or a map.
  expect(js, `homepage JavaScript ${(js / 1024).toFixed(0)} KB uncompressed`).toBeLessThan(560 * 1024);
});

// Track Next route traffic separately from the JSON layers used by the map.
function watchRouteRequests(page: Page) {
  const paths: string[] = [];
  page.on("request", request => {
    const url = new URL(request.url());
    if (url.searchParams.has("_rsc") || request.headers()["next-router-prefetch"]) {
      paths.push(url.pathname);
    }
  });
  return paths;
}

// Next prefetch only runs in production, and depends on which links enter
// the viewport. A desktop can expose the entire tool directory at once.
for (const width of [390, 1440]) {
  test(`browsing at ${width}px does not fetch other routes before navigation`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 960 });
    const prefetched = watchRouteRequests(page);

    for (const path of ["/", "/tools", "/tools/free-testosterone", "/tools/appointment-sheet", "/near-me"]) {
      await page.goto(path, { waitUntil: "networkidle" });
      await expect(page.locator("main h1").first()).toBeVisible();
      expect(prefetched, `Unexpected prefetch on ${path}`).toEqual([]);
    }
  });

  test(`reading and scrolling at ${width}px keeps map and article links idle`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 960 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const paths = watchRouteRequests(page);
    for (const path of [
      "/map", "/map/rankings", "/map/dfw", "/learn/alcohol-exception",
      "/learn/acid-lineup", "/learn/venous-leak", "/learn/read-your-labs",
      "/reputation-vs-label", "/reputation-vs-label/xyrem",
    ]) {
      await page.goto(path);
      await expect(page.locator('.safety-bar a')).toBeVisible();
      // Let IntersectionObserver see inline links, the reading list and the footer.
      await page.evaluate(async () => {
        const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
        for (let y = 0; y < document.body.scrollHeight; y += innerHeight * 0.8) {
          window.scrollTo(0, y);
          await frame();
          await frame();
        }
      });
      await page.getByRole("contentinfo").getByText("Disclosure").hover();
      await page.waitForLoadState("networkidle");
      expect(paths, `Unexpected route downloads while reading ${path}`).toEqual([]);
    }
  });
}

test("the calculator stays under budget and remains reachable through Tools", async ({ page }) => {
  // Measure a cold load before navigation can warm the browser cache.
  await page.goto("/tools/free-testosterone", { waitUntil: "networkidle" });
  const js = await page.evaluate(() => performance.getEntriesByType("resource")
    .filter((entry): entry is PerformanceResourceTiming =>
      entry instanceof PerformanceResourceTiming && new URL(entry.name).pathname.endsWith(".js"))
    .reduce((bytes, entry) => bytes + entry.decodedBodySize, 0));
  expect(js).toBeGreaterThan(0);
  expect(js, "calculator JavaScript, uncompressed").toBeLessThan(625 * 1024);

  await page.getByRole("navigation", { name: "Breadcrumb" }).getByText("Tools").click();
  await expect(page).toHaveURL(/\/tools$/);
  await page.locator('main a[href="/tools/free-testosterone"]').click();
  await expect(page).toHaveURL(/\/tools\/free-testosterone$/);
  await expect(page.locator("main h1")).toContainText(/testosterone/i);
});

test("map and article links navigate on demand, including series fragments", async ({ page }) => {
  await page.goto("/map");
  await page.getByRole("link", { name: /Ranked by index/ }).click();
  await expect(page).toHaveURL(/\/map\/rankings$/);
  await page.locator('main a[href="/map/dfw"]').click();
  await expect(page).toHaveURL(/\/map\/dfw$/);
  await expect(page.locator("h1")).toContainText("Dallas");

  await page.goto("/learn/alcohol-exception");
  await page.locator('article a[href="/after-hours#miami-after-hours"]').click();
  await expect(page).toHaveURL(/\/after-hours#miami-after-hours$/);
  await expect(page.locator("#miami-after-hours")).toBeInViewport();
});

for (const width of [390, 1440]) {
  test(`homepage images, fonts and on-demand search stay lean at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    const indexes: string[] = [];
    page.on("request", req => {
      if (req.url().includes("/article-index.json")) indexes.push(req.url());
    });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    // Buffered paint and layout entries include the cold load before hydration.
    // Keep these measurements in Playwright, off the public site.
    const vitals = await page.evaluate(async () => {
      let paint = 0, shift = 0, start = 0, last = 0, score = 0;
      const lcp = new PerformanceObserver(list => {
        for (const entry of list.getEntries()) paint = entry.startTime;
      });
      const layout = new PerformanceObserver(list => {
        for (const entry of list.getEntries()) {
          const { hadRecentInput, value, startTime } = entry as PerformanceEntry & { hadRecentInput: boolean; value: number };
          if (hadRecentInput) continue;
          if (score === 0 || startTime - last >= 1000 || startTime - start >= 5000) {
            score = 0;
            start = startTime;
          }
          score += value;
          last = startTime;
          shift = Math.max(shift, score);
        }
      });
      lcp.observe({ type: "largest-contentful-paint", buffered: true });
      layout.observe({ type: "layout-shift", buffered: true });
      await new Promise(resolve => setTimeout(resolve, 500));
      lcp.disconnect();
      layout.disconnect();
      return { lcpMs: Math.round(paint), cls: shift };
    });
    const sizes = await page.evaluate(() => {
      const entries = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
      const total = (pattern: RegExp) => entries.filter(e => pattern.test(e.name))
        .reduce((sum, entry) => sum + entry.decodedBodySize, 0);
      return { fonts: total(/\.woff2$/), plate: total(/after-hours\.jpg/), css: total(/\.css$/) };
    });
    console.log("After Hours homepage", JSON.stringify({ width, ...vitals, ...sizes }));
    expect(vitals.lcpMs).toBeGreaterThan(0);
    expect(vitals.cls).toBeLessThan(0.05);
    expect(sizes.fonts).toBeGreaterThan(0);
    expect(sizes.fonts).toBeLessThan(290 * 1024);
    expect(sizes.plate).toBeGreaterThan(0);
    expect(sizes.plate).toBeLessThan(32 * 1024);
    expect(sizes.css).toBeLessThan(155 * 1024);
    expect(indexes).toHaveLength(0);
    await page.goto("/learn");
    await page.getByRole("link", { name: "Search articles" }).click();
    await page.getByRole("combobox",{name:"Search the library"}).fill("testosterone");
    await expect(page.getByRole("option").first()).toBeVisible();
    expect(indexes).toEqual(["http://localhost:3111/article-index.json"]);
  });
}
