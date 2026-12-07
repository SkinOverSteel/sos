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
