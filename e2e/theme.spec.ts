import { test, expect } from "@playwright/test";

/**
 * color-scheme parity. The app's canonical theme is field (an obsidian
 * ground), so the document must declare `color-scheme: dark`; otherwise a
 * visitor whose OS is in light mode gets light native controls (scrollbars,
 * <select> menus, number spinners, autofill) on a dark page.
 * Guards the tokens.css declaration against being dropped in a refactor.
 */
test("the canonical field theme declares a dark color-scheme", async ({ page }) => {
  await page.goto("/");
  const { theme, colorScheme } = await page.evaluate(() => {
    const h = document.documentElement;
    return { theme: h.getAttribute("data-theme"), colorScheme: getComputedStyle(h).colorScheme };
  });
  expect(theme).toBe("field");
  expect(colorScheme).toBe("dark");
});

test("Human Signal keeps editorial copper separate from functional cyan", async ({ page }) => {
  const copper = "rgb(217, 138, 82)";
  const ink = "rgb(145, 68, 29)";
  await page.goto("/");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(18, 16, 15)");
  await expect(page.locator("h1 em")).toHaveCSS("color", copper);
  await expect(page.locator(".portrait img")).toBeVisible();
  await expect(page.locator(".sos-home__hero .sos-btn--primary")).toHaveCSS("background-color", copper);
  await page.goto("/learn/erectile-function-signal");
  await expect(page.locator(".reading-paper")).toHaveCSS("background-color", "rgb(245, 241, 232)");
  await expect(page.locator(".signal-opening em")).toHaveCSS("color", ink);
  await expect(page.locator(".signal-article > .sos-prose").first()).toHaveCSS("font-family", /newsreader/i);
  for (const href of ["/authors/editorial-desk", "/methodology"]) {
    await expect(page.locator(`.journal-byline__dates a[href="${href}"]`)).toHaveCSS("color", ink);
  }
  await expect(page.locator(".article-review-band .evidence-badge")).toHaveCSS("color", "rgb(40, 96, 68)");
});

test("lab and cost guides keep one reading column and share their own card", async ({ page, request }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  const examples = [
    ["normal-total-t-low-free-t", "high-shbg-low-free-t"],
    ["core-lab-panel-context", "core-lab-panel"],
    ["ed-medication-pricing", "ed-cash-vs-subscription"],
  ];
  for (const [slug, example] of examples) {
    const path = `/guides/labs-and-cost/${slug}`;
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.getByRole("main")).toHaveCount(1);
    await expect(page.locator("article h1")).toHaveCSS("font-family", /newsreader/i);
    await expect(page.locator("article .evidence-badge")).toBeVisible();
    const launch = page.locator(".lab-guide__example a");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const url = await page.locator('meta[property="og:image"]').getAttribute("content");
    const image = new URL(url!);
    expect(image.pathname).toBe(`${path}/opengraph-image`);
    const response = await request.get(image.pathname + image.search);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("image/png");
    await launch.click();
    await expect(page.locator(".sos-scenario")).toContainText("Hypothetical");
    expect(new URL(page.url()).searchParams.get("scenario")).toBe(example);
  }
});

test("headings outside the Journal use the same editorial face", async ({ page }) => {
  for (const path of ["/about", "/map", "/missing-signal-test"]) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(path === "/missing-signal-test" ? 404 : 200);
    const heading = page.getByRole("main").getByRole("heading", { level: 1 }).first();
    await expect(heading).toHaveCSS("font-family", /newsreader/i);
    await expect(heading).toHaveCSS("text-transform", "none");
  }
});

test("editorial artwork follows an article through search and related reading", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/learn");
  await page.getByRole("searchbox", { name: "Find an article" }).fill("sleep");
  const result = page.locator(".sos-lib__list li:first-child a").first();
  await expect(result.locator("img")).toBeVisible();
  const src = await result.locator("img").getAttribute("src");
  await result.click();
  const lead = page.locator(".journal-byline img");
  await expect(lead).toHaveAttribute("src", src!);
  await lead.evaluate((img: HTMLImageElement) => img.decode());
  const next = page.getByRole("navigation", { name: "Related reading" }).getByRole("link").first();
  await next.scrollIntoViewIfNeeded();
  const image = next.locator("img");
  await image.evaluate((img: HTMLImageElement) => img.decode());
  const nextSrc = await image.getAttribute("src");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await next.click();
  await expect(lead).toHaveAttribute("src", nextSrc!);
});
