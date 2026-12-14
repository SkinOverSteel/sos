import { test, expect } from "@playwright/test";

test("primary navigation identifies the current page or parent section", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Primary" });
  const current = nav.locator("[aria-current]");
  await expect(current).toHaveCount(0);
  await nav.getByRole("link", { name: "Learn" }).click();
  await expect(current).toHaveAttribute("aria-current", "page");
  await expect(current).toHaveText("Learn");
  for (const [path, name] of [
    ["/learn/read-your-labs", "Learn"],
    ["/tools/assay-grader", "Tools"],
    ["/map", "Near me"],
    ["/log", "The Log"],
  ]) {
    await page.goto(path);
    await expect(current).toHaveText(name);
    await expect(current).toHaveAttribute("aria-current", path === "/log" ? "page" : "location");
  }
});

test("reading progress ends at the sources and stays out of print", async ({ page }) => {
  for (const slug of ["ed-workup", "morning-erections", "product-forms"]) {
    await page.goto("/learn/" + slug);
    const bar = page.locator(".sos-progress");
    await expect(bar).toHaveCount(1);
    const fraction = () => bar.evaluate(el => Number((el as HTMLElement).style.getPropertyValue("--p")));
    await expect.poll(fraction).toBe(0);
    const end = await page.locator(".journal-sources").evaluate(el => el.getBoundingClientRect().bottom - innerHeight);
    await page.evaluate(y => scrollTo(0, y), end / 2);
    await expect.poll(fraction).toBeGreaterThan(0);
    expect(await fraction()).toBeLessThan(1);
    await page.evaluate(y => scrollTo(0, y), Math.ceil(end) + 2);
    await expect.poll(fraction).toBe(1);
    await page.emulateMedia({ media: "print" });
    await expect(bar).toBeHidden();
    await page.emulateMedia({ media: "screen" });
  }
});

for (const [device, width] of [["phone", 375], ["desktop", 1280]] as const) {
  test(`${device} article and score panel visual regression`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const options = { animations: "disabled", maxDiffPixelRatio: 0.01 } as const;
    await page.goto("/learn/ed-workup");
    await page.evaluate(() => document.fonts.ready);
    await expect(page.getByRole("banner")).toHaveScreenshot(`${device}-navigation.png`, options);
    await expect(page.locator(".sos-takeaways")).toHaveScreenshot(`${device}-takeaways.png`, options);
    await expect(page.locator(".journal-sources")).toHaveScreenshot(`${device}-sources.png`, options);
    await page.goto("/tools/erectile-function-score");
    for (const group of await page.locator(".shim-options").all()) {
      await group.locator("label").nth(2).click();
    }
    await page.getByRole("button", { name: "Read my score" }).click();
    await expect(page.locator(".shim-score")).toContainText("15");
    const bands = page.getByRole("group", { name: "SHIM scoring bands" });
    await expect(bands.locator("[aria-current]")).toHaveText("12–16 Mild to moderate");
    await expect(bands).toHaveScreenshot(`${device}-score-bands.png`, options);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test("the evidence note is readable by keyboard on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/learn/pde5-long-term");
  const context = page.locator(".grade-context");
  await context.locator("summary").press("Enter");
  await expect(context.getByText(/nitrate contraindication/)).toBeVisible();
  await expect(context.getByText(/No clinician is credited/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
