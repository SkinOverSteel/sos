import { test, expect } from "@playwright/test";
import metros from "../src/data/nearme/metros.json";

test("state, sort, disclosures and metro links work from the keyboard", async ({ page }) => {
  // Keep the map mounted without tracing thousands of unrelated SVG paths
  // on every Tab. near-me-map.spec.ts covers batched rendering and zoom.
  await page.route("**/us/hex-r4.json", route => route.fulfill({
    json: { rows: [["8426c81ffffffff", 100, 100, 9.9, 80.25, 7, 5.1, 168, 0]] },
  }));
  await page.goto("/near-me?ref=check#coverage");
  const list = page.locator(".sos-metros");
  const [state, sort] = await list.getByRole("combobox").all();
  await state.focus();
  await state.press("End");
  await state.press("Enter");
  await expect(page).toHaveURL(/state=WA/);
  await expect(list.getByRole("heading")).toHaveCount(1);
  await state.press("Home");
  await state.press("Enter");
  await page.keyboard.press("Tab");
  await expect(sort).toBeFocused();
  await sort.press("End");
  await sort.press("Enter");
  await expect(page).toHaveURL(/ref=check&sort=name#coverage/);
  await page.reload();
  await expect(sort).toHaveValue("name");
  await expect(page.locator(".map-plot [data-cell]")).toHaveCount(1);
  await sort.focus();
  const groups = list.locator(".sos-metros__group");
  const states = new Set(metros.map(m => m.states[0]));
  await expect(groups).toHaveCount(states.size);
  await expect(list.locator('button[aria-expanded="true"]')).toHaveCount(1);
  for (const group of await groups.all()) {
    const toggle = group.getByRole("heading", { level: 2 }).getByRole("button");
    await page.keyboard.press("Tab");
    await expect(toggle).toBeFocused();
    if (await toggle.getAttribute("aria-expanded") === "true") await toggle.press("Space");
    await toggle.press("Enter");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    const code = (await toggle.getAttribute("aria-controls"))!.slice("metros-".length);
    const expected = metros.filter(m => m.states[0] === code).sort((a, b) => a.name.localeCompare(b.name));
    await expect(group.getByRole("link")).toHaveCount(expected.length);
    for (const metro of expected) {
      await page.keyboard.press("Tab");
      const link = group.locator(`a[href="/map/${metro.slug}"]`);
      await expect(link).toBeFocused();
      await expect(link).toContainText(`MII ${metro.mii_us * 10}`);
    }
  }
  await page.emulateMedia({ media: "print" });
  await page.reload();
  await expect(list.locator(".sos-metros__row:visible")).toHaveCount(metros.length);
});

test("methodology targets and reading seam survive narrow screens and print", async ({ page }) => {
  await page.goto("/methodology");
  for (const id of ["ethics", "corrections"]) await expect(page.locator("#" + id)).toHaveCount(1);
  const seam = page.locator(".sos-seam");
  await expect(seam).toHaveCount(1);
  await expect(seam.locator("i:visible")).toHaveCount(10);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(seam).toBeVisible();
  await expect(seam.locator("i:visible")).toHaveCount(0);
  await page.emulateMedia({ media: "print" });
  await expect(seam).toBeHidden();
});

test("screen and assay results use polite status regions", async ({ page }) => {
  await page.goto("/tools/erectile-function-score");
  for (const group of await page.locator(".shim-options").all()) {
    await group.locator("label").nth(2).click();
  }
  await page.getByRole("button", { name: "Read my score" }).click();
  const status = page.locator('[role="status"][aria-live="polite"]');
  await expect(status.locator(".shim-score")).toBeVisible();
  await page.goto("/tools/assay-grader");
  await page.getByRole("button", { name: "Grade this panel" }).click();
  await expect(status.locator(".assay-grade")).toBeVisible();
});

test("each photographic treatment stays visible in print", async ({ page }) => {
  await page.goto("/learn");
  await page.emulateMedia({ media: "print" });
  for (const treatment of ["grain", "halftone", "engraving", "duotone"]) {
    const image = page.locator(`[data-frame-treatment="${treatment}"] img`).first();
    await expect(image).toBeVisible();
    await expect(image).toHaveCSS("filter", "grayscale(1)");
  }
});

test("all 20 metro scores use the national source on both surfaces", async ({ page }) => {
  expect(metros).toHaveLength(20);
  for (const [path, selector] of [["/near-me", ".sos-metros__row"], ["/map", "ol li"]]) {
    await page.goto(path);
    await expect(page.locator(".metro-score")).toHaveCount(20);
    for (const {slug, mii_us} of metros) {
      const row = page.locator(selector);
      const score = path === "/map"
        ? row.filter({has: page.locator(`a[href="/map/${slug}"]`)})
        : page.locator(`${selector}[href="/map/${slug}"]`);
      await expect(score.locator(".metro-score")).toHaveText(`MII ${mii_us * 10}`);
    }
  }
});
