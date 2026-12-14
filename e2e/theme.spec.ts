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
  const copper = "rgb(231, 163, 122)";
  const cyan = "rgb(92, 200, 224)";
  await page.goto("/");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(22, 22, 22)");
  await expect(page.locator("h1 em")).toHaveCSS("color", copper);
  await expect(page.locator(".material-section")).toHaveCSS("stroke", copper);
  await expect(page.locator(".sos-home__hero .sos-btn--primary")).toHaveCSS("background-color", cyan);
  await page.goto("/learn/erectile-function-signal");
  await expect(page.locator(".signal-opening em")).toHaveCSS("color", copper);
  await expect(page.locator(".signal-article > .sos-prose").first()).toHaveCSS("font-family", /newsreader/i);
  await expect(page.locator(".journal-byline__dates a")).toHaveCSS("color", cyan);
  await expect(page.locator(".article-review-band .evidence-badge")).toHaveCSS("color", "rgb(95, 181, 138)");
});
