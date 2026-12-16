import { expect, test } from "@playwright/test";

test("a short phone shows the opening answer or emergency action on every article", async ({ page, request }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 320, height: 640 });
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const paths = [...sitemap.matchAll(/<loc>https?:\/\/[^/]+(\/learn\/[^<]+)<\/loc>/g)].map(match => match[1]);
  expect(paths.length).toBeGreaterThanOrEqual(50);
  for (const path of paths) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const opening = page.locator("article [role=alert], .journal-byline__deck").first();
    await expect.soft(opening, path).toBeInViewport({ ratio: 1, timeout: 1000 });
    expect.soft(await page.evaluate(() => document.documentElement.scrollWidth), path).toBe(320);
  }
});

for (const width of [320, 390, 1280]) {
  test(`the feature byline and review dates occupy separate rows at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/learn/erectile-function-signal");
    await page.evaluate(() => document.fonts.ready);
    const rows = page.locator(".signal-opening .journal-byline__dates");
    await expect(rows).toHaveCount(2);
    const [byline, dates] = await rows.evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect()));
    expect(byline.bottom).toBeLessThanOrEqual(dates.top);
  });
}
