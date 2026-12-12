import { test, expect } from "@playwright/test";
import { gridDisk, latLngToCell } from "h3-js";

test("footer keeps support, privacy, referral disclosure and one closing signature", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByRole("link", { name: "Privacy" })).toHaveAttribute("href", "/privacy");
  await expect(footer.getByRole("link", { name: "Get support now" })).toHaveAttribute("href", "/support");
  await expect(footer.getByRole("link", { name: "Journal" })).toHaveAttribute("href", "/learn");
  await expect(footer.locator(".sos-foot__copy")).toHaveText(
    `© ${new Date().getUTCFullYear()} Skin Over Steel. Education only. Not medical advice. We sell nothing. Provider referral fees are disclosed at the link and never influence evidence grades or rankings.`,
  );
  await expect(footer.getByText("The signal, answered.")).toHaveCount(1);
  expect(await footer.evaluate(el => el.scrollWidth)).toBeLessThanOrEqual(320);
  await page.emulateMedia({ media: "print" });
  await expect(footer).toBeHidden();
});

test("free fraction interpretation stays consistent with the displayed interval", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/tools/free-testosterone");
  await page.locator("#totalT").fill("520");
  await page.locator("#albumin").fill("4.3");
  for (const [shbg, fraction, message] of [
    ["60", "1.4%", "relatively small"],
    ["25", "2.4%", "within the broad typical range"],
    ["20", "2.6%", "Reference ranges still vary"],
    ["12", "3.1%", "relatively large"],
  ]) {
    await page.locator("#shbg").fill(shbg);
    await page.getByRole("button", { name: "Calculate free T" }).click();
    await expect(page.locator(".calculator-totals strong")).toHaveText(fraction + " of total");
    const note = page.locator(".fraction-context");
    await expect(note).toContainText(message);
    if (fraction === "2.6%") await expect(note).not.toContainText("within");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
});

for (const [device, width] of [["phone", 375], ["desktop", 1280]] as const) {
  test(`${device} Near me, Log and footer visual regression`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const options = { animations: "disabled", maxDiffPixelRatio: 0.01 } as const;
    // Exercise real H3 rendering independently of refreshes to the public dataset.
    const rows = gridDisk(latLngToCell(39, -98, 4), 4).sort().map((id, i) => {
      const score = [10, 35, 60, 80][i % 4];
      return [id, score, score, 1, 1, 1, 1, 4, 1];
    });
    await page.route("**/us/hex-r4.json", route => route.fulfill({ json: { cols: [], rows } }));
    await page.goto("/near-me");
    const map = page.locator(".sos-map-frame");
    await expect(map.locator("[data-cell]")).toHaveCount(rows.length);
    await expect(map.locator('path[fill-rule="evenodd"]')).toBeAttached();
    await expect(map.locator('path[stroke-opacity="0.9"]')).toBeAttached();
    await page.evaluate(() => document.fonts.ready);
    await expect(map).toHaveScreenshot(`${device}-near-me.png`, options);
    await page.goto("/log");
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator(".sos-log-empty")).toHaveScreenshot(`${device}-log.png`, options);
    await expect(page.getByRole("contentinfo")).toHaveScreenshot(`${device}-footer.png`, options);
  });
}
