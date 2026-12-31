import { expect, test } from "@playwright/test";

const stages = [
  ["appointment", ["/healthcare-navigation", "/near-me", "/tools/appointment-sheet"]],
  ["prices", ["/directory", "/lab-bill", "/prescription-price-gap", "/tools/treatment-cost"]],
  ["bill", ["/second-bill"]],
] as const;

for (const width of [320,1440]) {
  test(`reach each stage of care from Tools at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height:820});
    await page.goto("/tools");
    await page.getByRole("link", {name:/The Cost of Care/}).click();
    await expect(page).toHaveURL(/\/cost-of-care$/);
    const guide = page.locator(".care-collection");
    await expect(guide.locator("h1")).toHaveText("The Cost of Care");
    await expect(guide.locator("section")).toHaveCount(3);
    for (const [id,paths] of stages) {
      await guide.locator('a[href="#' + id + '"]').click();
      await expect(page).toHaveURL(new RegExp("#" + id + "$"));
      const section = guide.locator("#" + id);
      await expect(section.locator("h2")).toBeInViewport();
      expect(await section.locator("li a").evaluateAll(links => links.map(a => a.getAttribute("href")))).toEqual(paths);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.emulateMedia({media:"print"});
    await expect(guide.locator("nav")).toBeHidden();
    for (const note of await guide.locator(".care-keep").all()) await expect(note).toBeVisible();
  });
}

test("each collection destination loads and the worksheet keeps its amounts", async ({page,request}) => {
  for (const [,paths] of stages) for (const path of paths) {
    const response = await request.get(path);
    expect(response.status(),path).toBe(200);
  }
  await page.goto("/second-bill");
  const share = page.getByLabel("Patient responsibility on the EOB");
  await share.fill("35.15");
  const popup = page.waitForEvent("popup");
  await page.getByRole("link",{name:/The Cost of Care/}).click();
  const guide = await popup;
  await expect(guide).toHaveURL(/\/cost-of-care#bill$/);
  await expect(guide.locator("#bill h2")).toBeInViewport();
  await guide.close();
  await expect(share).toHaveValue("35.15");
});
