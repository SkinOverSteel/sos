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
  const sunday = page.locator(".moment-row").filter({hasText: "The Sunday after"});
  await expect(sunday).toHaveCount(1);
  await expect(page.locator(".moment-row")).toHaveCount(2);
  await sunday.click();
  await expect(page.locator("h1")).toHaveText("The Sunday after");
  await expect(page.locator(".next-reading")).toHaveCount(1);
});

for (const width of [320,390,1440]) {
  test(`emergency link stays reachable at ${width}px`, async ({page}) => {
    await page.setViewportSize({width,height:740});
    await page.goto("/");
    const link = page.locator(".safety-bar a");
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
