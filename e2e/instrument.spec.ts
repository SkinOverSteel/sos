import { test, expect } from "@playwright/test";

test("the brand and instrument icons keep their text alternatives", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const home = page.getByRole("banner").getByRole("link", { name: "Skin Over Steel" });
  await expect(home.locator(".sos-emblem")).toHaveAttribute("aria-hidden", "true");
  const nav = page.getByRole("navigation", { name: "Primary" });
  await expect(nav.locator('svg[viewBox="0 0 24 24"][stroke-width="1.5"][aria-hidden="true"]')).toHaveCount(5);
  const units = page.locator(".signal-rule i");
  expect(await units.evaluateAll(nodes => nodes.map(n => n.className).join(" ")))
    .toBe("dot dot dot dash dash dash dot dot dot");
  await expect(units.first()).toHaveCSS("animation-name", "none");
});

test("each grade pairs a label with a distinct mark", async ({ page }) => {
  await page.goto("/learn");
  const legend = page.locator(".sos-lib__legend");
  const paths = new Set();
  for (const label of ["Established", "Emerging", "Anecdote", "High risk"]) {
    const badge = legend.locator(".evidence-badge").filter({ hasText: label });
    await expect(badge).toBeVisible();
    await expect(badge.locator("svg")).toHaveAttribute("aria-hidden", "true");
    paths.add(await badge.locator("path").last().getAttribute("d"));
  }
  expect(paths.size).toBe(4);
});

test("the printed assay keeps the findings and disclosure together", async ({ page }) => {
  await page.goto("/tools/assay-grader");
  await page.getByRole("button", { name: "Grade this panel" }).click();
  const result = page.locator(".assay-grader .sos-clinician-print");
  await expect(result).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(result.locator(".assay-findings")).toBeVisible();
  await expect(result.getByText(/This grades the/)).toBeVisible();
  await expect(page.locator(".assay-actions")).toBeHidden();
  await expect(page.locator(".assay-grader form")).toBeHidden();
});

test("grade filters work with a keyboard and reset to the full Journal", async ({ page }) => {
  await page.goto("/learn#library");
  const articles = page.locator(".sos-lib__item");
  const count = await articles.count();
  const controls = page.getByRole("group", { name: "Filter by evidence grade" });
  const emerging = controls.getByRole("button", { name: "Emerging" });
  await expect(emerging.locator("svg")).toHaveAttribute("aria-hidden", "true");
  await emerging.press("Space");
  await expect(emerging).toHaveAttribute("aria-pressed", "true");
  await expect(articles.first()).toBeVisible();
  await expect(articles.filter({ hasNotText: "Emerging" })).toHaveCount(0);
  const search = page.getByRole("searchbox", { name: "Find an article" });
  await search.fill("xyz-no-match");
  await expect(articles).toHaveCount(0);
  await page.getByRole("button", { name: "clear the filters" }).press("Enter");
  await expect(search).toBeFocused();
  await expect(search).toHaveValue("");
  await expect(articles).toHaveCount(count);
});

test("the Journal and tools directory fit a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/learn#library");
  for (const button of await page.locator(".sos-lib__controls button").all()) {
    expect(await button.evaluate(el => el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.goto("/tools");
  await expect(page.locator(".tool-grid a .instrument-mark")).toHaveCount(5);
  await expect(page.locator(".tool-grid h2").first()).toHaveCSS("text-transform", "uppercase");
  const cover = page.locator(".hub-lead img");
  await expect(cover).toHaveAttribute("width", "760");
  await cover.evaluate((img: HTMLImageElement) => img.decode());
  expect(await cover.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThanOrEqual(288);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("the compact Morse O keeps the support link beside the brand", async ({ page }) => {
  await page.goto("/missing-signal-test");
  const banner = page.getByRole("banner");
  const home = banner.getByRole("link", { name: "Skin Over Steel" });
  const support = banner.getByRole("link", { name: "Get support now" });
  await expect(home.locator(".sos-emblem")).toBeVisible();
  await expect(home.locator(".morse-o")).toBeHidden();
  for (const width of [320, 390, 600]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(home.locator(".morse-o")).toBeVisible();
    await expect(home.locator(".sos-emblem")).toBeHidden();
    await expect(support).toBeVisible();
    const brandBox = await home.boundingBox();
    const supportBox = await support.boundingBox();
    expect(brandBox!.y).toBeCloseTo(supportBox!.y, 0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});

test("Near me keeps ZIP search usable on a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.route("**/zips/752.json", route => route.fulfill({
    json: { "75201": [32.79, -96.8, "Dallas", "TX"] },
  }));
  await page.route("**/pois/*.json", route => route.fulfill({ json: [] }));
  await page.goto("/near-me");
  const zip = page.getByLabel("US ZIP code");
  await expect(zip).toBeInViewport();
  await zip.fill("75201");
  await page.getByRole("button", { name: "Find", exact: true }).click();
  await expect(page.getByText(/Near 75201/).first()).toContainText("Dallas, TX");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("the active Log keeps its privacy notice and makes room for entries", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/log");
  await expect(page.getByRole("button", { name: "Start a log" })).toBeInViewport();
  await page.setViewportSize({ width: 390, height: 844 });
  const image = page.locator(".hub-lead img");
  await expect(image).toBeVisible();
  await page.getByRole("button", { name: "Start a log" }).click();
  await expect(image).toBeHidden();
  await page.setViewportSize({ width: 320, height: 800 });
  await expect(page.getByLabel("Log privacy")).toBeVisible();
  await expect(page.getByRole("button", { name: "Download backup" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
