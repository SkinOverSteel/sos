import { test, expect } from "@playwright/test";

/**
 * The front door's workflow, end to end. The copy lint (copy.spec.ts) checks
 * voice; this checks that the things the homepage promises actually happen.
 */

test("every route tile and section link resolves", async ({ page, request }) => {
  await page.goto("/");
  const hrefs = await page.locator("main a[href^='/'], body a[href^='/']").evaluateAll((as) =>
    Array.from(new Set(as.map((a) => (a as HTMLAnchorElement).getAttribute("href") || ""))).filter((h) => h && !h.startsWith("/#")),
  );
  expect(hrefs.length).toBeGreaterThan(12);
  const bad: string[] = [];
  for (const h of hrefs) {
    const res = await request.get(h);
    if (res.status() !== 200) bad.push(`${h}: ${res.status()}`);
  }
  expect(bad, bad.join("\n")).toEqual([]);
});

test("the care strip leads to the ZIP finder and validates input", async ({ page }) => {
  await page.route("**/zips/752.json", route => route.fulfill({
    json: { "75201": [32.79, -96.8, "Dallas", "TX"] },
  }));
  await page.route("**/pois/*.json", route => route.fulfill({ json: [] }));
  await page.goto("/");
  await page.locator('.sos-home__next a[href="/near-me"]').click();
  await expect(page).toHaveURL(/\/near-me$/);
  const zip = page.getByLabel("US ZIP code");
  await zip.fill("752");
  await zip.press("Enter");
  expect(await zip.evaluate((el: HTMLInputElement) => el.checkValidity())).toBe(false);
  await zip.fill("75201");
  await zip.press("Enter");
  await expect(page.getByText(/Near 75201/).first()).toContainText("Dallas, TX");
});

test("the trust line and three-line heading fit the first viewport", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const trust = page.locator(".sos-home__trust");
  await expect(trust).toHaveAttribute("href", "/methodology");
  await expect(trust).toContainText(/Editorial Desk · Updated .* · [1-9]\d* cited sources/);
  for (const [width, height] of [[320, 680], [375, 667], [768, 768], [1440, 800], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    await expect(trust).toBeInViewport({ ratio: 1 });
    const lines = await page.locator("h1").evaluate(el =>
      Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)));
    expect(lines).toBeLessThanOrEqual(3);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
  await expect(page.locator(".sos-morse")).toHaveCount(1);
  await expect(page.locator(".signal-rule .dot").first()).toHaveCSS("width", "6px");
  await expect(page.locator(".signal-rule .dash").first()).toHaveCSS("width", "22px");
  await expect(page.locator(".signal-rule .sos-morse")).toHaveCSS("gap", "12px");
  await expect(page.locator(".sos-ruler")).toBeVisible();
  await expect(page.locator("main a")).toHaveCount(18);
});

test("support is reachable above the fold on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto("/");
  const support = page.locator("header a[href='/support']");
  await expect(support).toBeVisible();
  const box = await support.boundingBox();
  expect(box && box.y + box.height).toBeLessThan(780);
});

test("the Find care map is a static image that links to the full map", async ({ page }) => {
  const shards: string[] = [];
  page.on("request", request => {
    if (/hex-r\d\.json/.test(request.url())) shards.push(request.url());
  });
  await page.goto("/");
  await page.mouse.wheel(0, 2000);
  await page.waitForLoadState("networkidle");
  expect(shards).toEqual([]);
  await expect(page.locator("a.sos-home__map")).toHaveCount(0);
  await page.goto("/near-me");
  const img = page.locator("a.sos-home__map img");
  await img.scrollIntoViewIfNeeded();
  await expect(img).toHaveAttribute("src", "/map/us-preview.svg");
  // lazy-loaded: poll until the browser has decoded it
  await expect
    .poll(() => img.evaluate((el) => { const i = el as HTMLImageElement; return i.complete && i.naturalWidth > 0; }), { timeout: 10000 })
    .toBe(true);
  await expect(page.locator("a.sos-home__map")).toHaveAttribute("href", "/map");
});

test("the ruled links lead to care, the directory and the four Log phases", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto("/");
  const links = page.getByRole("navigation", { name: "Care and tracking" }).getByRole("link");
  await expect(links).toHaveCount(3);
  for (const [i, target] of ["/near-me", "/directory", "/log"].entries()) {
    await expect(links.nth(i)).toHaveAttribute("href", target);
  }
  await links.last().press("Enter");
  await expect(page.locator(".log-timeline li")).toHaveCount(4);
  await page.goto("/missing-signal-test");
  await expect(page.locator(".sos-morse")).toHaveCount(0);
});

test("the primary mobile action jumps to four starting points", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/");
  await page.getByRole("link", { name: "Find my starting point" }).click();
  await expect(page.locator("#home-routes")).toBeInViewport();
  const routes = page.locator('section[aria-labelledby="home-routes"] .sos-home__routes');
  await expect(routes.locator('a[href^="/learn/"]')).toHaveCount(4);
  await expect(page.locator('.urgent-strip[href="/support"]')).toContainText("emergency department now");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
