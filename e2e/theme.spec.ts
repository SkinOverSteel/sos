import { test, expect } from "@playwright/test";

test("midnight surround, paper body and focus stay distinct", async ({page}) => {
  await page.goto("/learn/read-your-labs");
  await expect(page.locator(".night-head")).toHaveCSS("background-color", "rgb(11, 15, 20)");
  await expect(page.locator(".night-paper")).toHaveCSS("background-color", "rgb(240, 233, 222)");
  await expect(page.locator(".safety-bar a")).toHaveCSS("color", "rgb(255, 74, 61)");
  await expect(page.locator(".night-scene h1")).toHaveCSS("font-style", "italic");
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus-visible").first()).toHaveCSS("outline-color", "rgb(92, 200, 224)");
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

test("the cover uses a local photograph with a scrim behind all text", async ({page}) => {
  await page.goto("/");
  for (const width of [320,390,768,1440]) {
    await page.setViewportSize({width,height:800});
    const heading = page.locator("main h1");
    await expect(heading).toHaveCSS("font-family", /newsreader/i);
    await expect(heading).toHaveCSS("font-style", "italic");
    await expect(heading).toBeInViewport({ratio:1});
    expect(await page.locator(".cover img").evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    expect(await page.locator(".night-caption").evaluate(el => getComputedStyle(el,"::before").backgroundImage)).toContain("linear-gradient");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});

test("body and quiet ink retain at least 7:1 on paper and midnight", async ({page}) => {
  await page.goto("/learn/sleep-and-erections");
  for (const selector of ["main", ".night-paper"]) {
    const ratios = await page.locator(selector).evaluate(el => {
      const style = getComputedStyle(el);
      function light(hex:string) {
        return [0.2126,0.7152,0.0722].reduce((sum,w,i) => {
          const c = parseInt(hex.slice(1+2*i,3+2*i),16)/255;
          return sum+w*(c <= 0.04045 ? c/12.92 : ((c+0.055)/1.055)**2.4);
        },0)+0.05;
      }
      const ground = light(style.getPropertyValue("--sos-e0").trim());
      return ["text-hi","text-md","text-lo"].map(key => {
        const ratio = light(style.getPropertyValue("--sos-"+key).trim())/ground;
        return Math.max(ratio,1/ratio);
      });
    });
    for (const ratio of ratios) expect(ratio).toBeGreaterThanOrEqual(7);
  }
});
