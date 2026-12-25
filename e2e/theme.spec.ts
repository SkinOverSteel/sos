import { test, expect } from "@playwright/test";

test("dark reading persists while chrome stays steel", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme","light");
  await page.getByLabel("Dark reading").check();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme","dark");
  await expect(page.locator("main")).toHaveCSS("color-scheme","dark");
  await expect(page.locator(".sos-header")).toHaveCSS("background-color","rgb(9, 10, 12)");
});

test("Paper uses copper for emphasis and blue only for focus", async ({ page }) => {
  const copper = "rgb(217, 138, 82)";
  const ink = "rgb(137, 66, 18)";
  await page.goto("/");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(9, 10, 12)");
  await expect(page.locator("h1 em")).toHaveCount(0);
  await expect(page.getByRole("img", { name: /engraved human heart/i })).toBeVisible();
  await expect(page.locator(".sos-home__hero .sos-btn--primary")).toHaveCSS("background-color", copper);
  await page.goto("/learn/erectile-function-signal");
  await expect(page.locator(".reading-paper")).toHaveCSS("background-color", "rgb(243, 241, 236)");
  await expect(page.locator(".signal-opening em")).toHaveCSS("color", ink);
  await expect(page.locator(".signal-article > .sos-prose").first()).toHaveCSS("font-family", /newsreader/i);
  await expect(page.locator('.journal-byline__dates a[href="/authors/editorial-desk"]')).toHaveCSS("color", ink);
  await expect(page.locator('.review-strip a[href="/methodology"]')).toContainText("Last reviewed");
  await expect(page.locator(".review-strip .evidence-badge")).toHaveCSS("color", "rgb(40, 96, 68)");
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
    await expect(page.locator("article h1")).toHaveCSS("font-family", /archivo/i);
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
    await expect(heading).toHaveCSS("font-family", /archivo/i);
    await expect(heading).toHaveCSS("text-transform", "uppercase");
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

test("Archivo uses the condensed width axis at every heading breakpoint", async ({ page }) => {
  await page.goto("/");
  const title = page.locator("h1");
  for (const width of [375, 768, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(title).toHaveCSS("font-family", /^Archivo/);
    await expect(title).toHaveCSS("font-weight", "780");
    await expect(title).toHaveCSS("text-transform", "uppercase");
    await expect(title).toHaveCSS("font-stretch", "78%");
    const ratio = await title.evaluate(async heading => {
      await document.fonts.ready;
      const probe = document.createElement("span");
      probe.textContent = "SKIN OVER STEEL";
      probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap";
      heading.append(probe);
      const condensed = probe.getBoundingClientRect().width;
      probe.style.fontStretch = "100%";
      const normal = probe.getBoundingClientRect().width;
      probe.remove();
      return condensed / normal;
    });
    expect(ratio).toBeLessThan(0.95);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});

test("reading and steel tokens meet the contrast floor in both themes", async ({ page }) => {
  await page.goto("/");
  for (const dark of [false, true]) {
    if (dark) await page.getByLabel("Dark reading").check();
    for (const selector of [".sos-header", "main", ".sos-home__masthead"]) {
      const colors = await page.locator(selector).first().evaluate(element => {
        const style = getComputedStyle(element);
        const luminance = (token: string) => {
          const hex = style.getPropertyValue("--sos-" + token).trim();
          if (!/^#[\da-f]{6}$/i.test(hex)) throw new Error(token + " must resolve to a hex color, got " + hex);
          return [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
            const channel = parseInt(hex.slice(1 + 2*i, 3 + 2*i), 16) / 255;
            const linear = channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
            return sum + weight * linear;
          }, 0);
        };
        return ["e0", "e1", "e2"].map(surface => {
          const background = luminance(surface) + 0.05;
          const ratio = (token: string) => {
            const value = (luminance(token) + 0.05) / background;
            return Math.max(value, 1 / value);
          };
          return { surface, body: ratio("text-md"), quiet: ratio("text-lo"), display: ratio("text-hi"),
            control: ratio("line-control"), focus: ratio("signal") };
        });
      });
      for (const row of colors) {
        const context = selector + " " + row.surface + (dark ? " dark" : " light");
        expect(row.body, context).toBeGreaterThanOrEqual(7);
        expect(row.quiet, context).toBeGreaterThanOrEqual(7);
        expect(row.display, context).toBeGreaterThanOrEqual(4.5);
        expect(row.control, context).toBeGreaterThanOrEqual(3);
        expect(row.focus, context).toBeGreaterThanOrEqual(3);
      }
    }
  }
});
