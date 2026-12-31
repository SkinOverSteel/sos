import { expect, test } from "@playwright/test";
import { liveTools } from "../src/lib/tools";

for (const width of [320, 1440]) {
  test(`the five tools explain saving, fit the screen and keep keyboard focus clear at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 760 });
    await page.goto("/tools");
    const rows = page.getByRole("navigation", { name: "Choose a tool" }).getByRole("link");
    await expect(rows).toHaveCount(liveTools.length);
    await expect(rows.locator("small")).toHaveText([
      /Showing your score saves/,
      /Examples and research mode stay unsaved/,
      /saves nothing/,
      /Choose Save to Prep Packet/,
      /Choose Save to Prep Packet/,
    ]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    for (const { slug, title } of liveTools) {
      const link = page.getByRole("link", { name: title, exact: true });
      await expect(link).toHaveAttribute("href", "/tools/" + slug);
      await link.press("Enter");
      await expect(page).toHaveURL("/tools/" + slug);
      const tool = page.locator(".tool-workspace");
      await expect(tool.locator(".sos-tool-title")).toHaveText(title);
      const paper = tool.locator(slug === "appointment-sheet" ? ".appointment-sheet" : ".sos-frame").first();
      await expect(paper).toHaveCSS("background-color", "rgb(240, 233, 222)");
      if (slug === "free-testosterone" || slug === "treatment-cost") {
        await expect(paper.locator("input.sos-field").first()).toHaveCSS("background-color", "rgb(250, 246, 239)");
      }
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), slug).toBe(width);
      const peers = tool.getByRole("navigation", { name: "All tools" });
      await expect(peers.getByRole("link", { name: title, exact: true })).toHaveCount(0);
      for (const target of [paper.locator("input:visible:not(:disabled), select:visible, textarea:visible, button:visible:not(:disabled)").first(), peers.getByRole("link").last()]) {
        await target.focus();
        await expect(target).toBeFocused();
        await expect.poll(() => target.evaluate(node => {
          const rect = node.getBoundingClientRect();
          return rect.top >= 0 && rect.bottom <= document.querySelector(".safety-bar")!.getBoundingClientRect().top;
        })).toBe(true);
      }
      await tool.locator(".sos-tool-exit a").click();
      await expect(page).toHaveURL("/tools");
    }
    expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
  });
}
