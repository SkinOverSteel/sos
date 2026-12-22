import { test, expect } from "@playwright/test";

/**
 * Payload budget for the front door. The homepage is static HTML, one CSS
 * file, the fonts, a static map image and the framework runtime. Nothing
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

// Next prefetch only runs in production, and depends on which links enter
// the viewport. A desktop can expose the entire tool directory at once.
for (const width of [390, 1440]) {
  test(`browsing at ${width}px does not fetch other routes before navigation`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 960 });
    const prefetched: string[] = [];
    page.on("request", request => {
      const url = new URL(request.url());
      if (url.searchParams.has("_rsc") || request.headers()["next-router-prefetch"]) {
        prefetched.push(url.pathname);
      }
    });

    for (const path of ["/", "/tools", "/tools/free-testosterone", "/tools/appointment-sheet", "/near-me"]) {
      await page.goto(path, { waitUntil: "networkidle" });
      await expect(page.locator("main h1").first()).toBeVisible();
      expect(prefetched, `Unexpected prefetch on ${path}`).toEqual([]);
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
