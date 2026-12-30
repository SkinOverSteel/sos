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

test("a single scene leads into the library and five moments", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("navigation", {name:"Primary"}).getByRole("link")).toHaveText(["Learn", "Tools", "Near me", "Directory", "Support"]);
  await expect(page.locator(".cover img")).toHaveCount(1);
  await expect(page.locator(".night-credit")).toContainText(/Editorially reviewed · Updated .+ · \d+ cited sources/);
  await expect(page.locator(".way-in a")).toHaveCount(1);
  await expect(page.locator(".moment-row")).toHaveCount(5);
  await expect(page.locator("main form,main button")).toHaveCount(0);
  await page.locator(".way-in a").click();
  await expect(page).toHaveURL(/\/learn$/);
  await page.getByRole("searchbox").fill("Sunday after");
  const sunday = page.locator(".moment-row").filter({hasText: "Sunday after a night you barely remember"});
  await expect(sunday).toHaveCount(1);
  await expect(page.locator(".moment-row")).toHaveCount(2);
  await sunday.click();
  await expect(page.locator("h1")).toHaveText("Sunday after a night you barely remember");
  await expect(page.locator(".next-reading")).toHaveCount(1);
});

for (const width of [320,390,1440]) {
  test(`emergency link stays reachable at ${width}px`, async ({page}) => {
    await page.setViewportSize({width,height:740});
    await page.goto("/");
    const link = page.locator(".safety-bar a");
    await expect(page.locator(".sos-skip + aside.safety-bar")).toHaveCount(1);
    await page.evaluate(() => document.fonts.ready);
    await expect.poll(() => page.evaluate(() => {
      const bar = document.querySelector(".safety-bar")!;
      const height = Math.ceil(bar.getBoundingClientRect().height);
      return height === parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--safety-height"))
        && parseFloat(getComputedStyle(document.body).paddingBottom) >= height;
    })).toBe(true);
    for (const row of await page.locator(".night-key dl > div").all()) {
      const badge = await row.locator(".evidence-badge").boundingBox();
      const phrase = await row.locator("dd").boundingBox();
      expect(badge!.x + badge!.width).toBeLessThan(phrase!.x);
      expect(Math.abs(phrase!.y - badge!.y)).toBeLessThan(5);
      expect(phrase!.height).toBeLessThanOrEqual(badge!.height);
    }
    await expect(link).toHaveAttribute("href","/support");
    await expect(link).toHaveCSS("color","rgb(255, 74, 61)");
    await expect(link).toBeInViewport({ratio:1});
    await page.locator(".instruments a").last().focus();
    await expect(link).toBeInViewport({ratio:1});
    await page.goto("/tools/appointment-sheet");
    const field = page.getByLabel("In your words").first();
    await field.focus();
    await expect(field).toBeFocused();
    const [input, bar] = await Promise.all([field.boundingBox(), page.locator(".safety-bar").boundingBox()]);
    expect(input!.y + input!.height).toBeLessThanOrEqual(bar!.y);
  });
}

test("care search and the Log are reachable through their designated sections", async ({page}) => {
  await page.goto("/");
  await page.locator(".night-head a[href='/near-me']").click();
  await expect(page).toHaveURL(/\/near-me$/);
  await page.locator(".night-head a[href='/tools']").click();
  await page.locator("main a[href='/log']").first().click();
  await expect(page).toHaveURL(/\/log$/);
});

test("the grade key, tool descriptions and care links are in the homepage body", async ({page}) => {
  await page.goto("/");
  const rows = page.locator(".night-key dl > div");
  await expect(rows).toHaveCount(4);
  for (const row of await rows.all()) {
    const id = await row.locator("dt .evidence-badge").getAttribute("aria-describedby");
    const phrase = await row.locator("dd").innerText();
    expect(phrase.trim().split(/\s+/).length).toBeLessThan(12);
    await expect(row.locator("dt .evidence-badge")).toHaveAccessibleDescription((await page.locator("#" + id).textContent())!);
  }
  await expect(page.locator(".instruments > a small")).toHaveCount(3);
  for (const path of ["/directory", "/near-me"]) {
    await expect(page.locator(`main a[href="${path}"]`)).toHaveCount(1);
  }
});

test("the seven library sections share fragment links and order with the ItemList", async ({page}) => {
  await page.goto("/learn");
  const sections = page.locator(".sos-lib__group");
  await expect(sections).toHaveCount(7);
  const schema = await page.locator('main script[type="application/ld+json"]').evaluateAll(nodes =>
    nodes.map(node => JSON.parse(node.textContent!)).find(data => data["@type"] === "CollectionPage"));
  expect(schema.mainEntity.numberOfItems).toBe(7);
  for (const [i, section] of (await sections.all()).entries()) {
    const group = schema.mainEntity.itemListElement[i];
    await expect(section.locator("h2 a")).toHaveText(group.name);
    await expect(section.locator("h2 a")).toHaveAttribute("href", new URL(group.url).hash);
    expect("#" + await section.getAttribute("id")).toBe(new URL(group.url).hash);
    await expect(section.locator(".moment-row")).toHaveCount(group.item.numberOfItems);
  }
  await page.locator('.library-filters summary').click();
  await page.getByRole("button", {name:/^Established \(/}).click();
  await expect(page.locator(".moment-row")).not.toHaveCount(0);
  await expect(page.locator('.moment-row .evidence-badge:not([aria-label="Established"])')).toHaveCount(0);
  await page.getByRole("searchbox").fill("How sleep affects erections");
  await expect(page.locator(".moment-row")).toHaveCount(1);
  await expect(page.locator(".moment-row")).toHaveAttribute("href","/learn/sleep-and-erections");
});

test("one editorial event covers the December opening pass", async ({page}) => {
  await page.goto("/updates");
  const event = page.locator('main li:has(time[datetime="2026-12-29"])');
  await expect(event).toHaveCount(1);
  await expect(event).toHaveText("Dec 29 — all 75 articles received new editorial openings and moment titles.");
});

test("After Hours keeps the library headings, hashes and all 23 members", async ({page}) => {
  await page.goto("/learn");
  const headings = page.locator(".sos-lib__head h2 a");
  const links = await headings.evaluateAll(nodes => nodes.map(a => [a.textContent, a.getAttribute("href")]));
  await page.goto("/after-hours");
  await expect(page.locator("main p").first()).toHaveText("After Hours is a selection. The full library is organized by moment.");
  expect(await headings.evaluateAll(nodes => nodes.map(a => [a.textContent, a.getAttribute("href")]))).toEqual(links);
  await expect(page.locator(".moment-row")).toHaveCount(23);
});
