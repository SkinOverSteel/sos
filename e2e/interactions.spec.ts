import { test, expect } from "@playwright/test";
import { substances, getInteraction } from "../src/data/interactions";
import { SOURCES } from "../src/lib/sources";

const hub = "/reputation-vs-label";

for (const width of [1280, 320]) {
  test(`interaction grid distinguishes all reviewed and unreviewed pairs at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(hub);
    await page.getByRole("link", { name: "Interaction grid" }).click();
    const grid = page.locator("#interactions");
    await expect(grid.getByText("Unreviewed does not mean safe.")).toBeVisible();
    const mobile = width === 320;
    const selector = grid.getByRole("combobox");
    await expect(mobile ? selector : grid.getByRole("table")).toBeVisible();
    let warnings = 0;
    for (const [i, a] of substances.entries()) {
      if (mobile) await selector.selectOption(a.id);
      const row = mobile
        ? grid.getByRole("list", { name: `Pairs with ${a.label}` })
        : grid.locator("tbody tr").nth(i);
      const cells = row.locator(mobile ? "li" : "td");
      await expect(cells).toHaveCount(mobile ? 5 : 6);
      for (const [j, b] of substances.filter(item => !mobile || item !== a).entries()) {
        const cell = cells.nth(j);
        const claim = getInteraction(a.id, b.id);
        if (!claim) {
          await expect(cell).toContainText(a === b ? "—" : "Unreviewed");
          await expect(cell.getByRole("link")).toHaveCount(0);
          continue;
        }
        warnings++;
        const link = cell.getByRole("link", { name: /Don’t mix/ });
        const target = `#pair-${claim.a}-${claim.b}`;
        await expect(link).toHaveAttribute("href", target);
        const card = grid.locator(target);
        await expect(card).toContainText(claim.note);
        await expect(card.getByText("Read the article")).toHaveAttribute("href", `/learn/${claim.articleSlug}`);
        for (const n of claim.sources!) {
          await expect(card.getByText(`[${n}]`)).toHaveAttribute("href", SOURCES[claim.articleSlug!][n - 1].url);
        }
      }
    }
    expect(warnings).toBe(8);
    await grid.getByRole("link", { name: /Don’t mix/ }).first().click();
    await expect(grid.locator(":target")).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
