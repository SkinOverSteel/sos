import { expect, test } from "@playwright/test";
import { gridDisk, latLngToCell } from "h3-js";

for (const fallback of [false, true]) {
  test(`national map draws all batches and supports keyboard zoom ${fallback ? "without workers" : "with a worker"}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    if (fallback) {
      await page.addInitScript(() => {
        Object.defineProperty(window, "Worker", { value: undefined });
      });
    }
    const workers: string[] = [];
    page.on("worker", worker => workers.push(worker.url()));
    for (const resolution of [4, 5]) {
      const rows = gridDisk(latLngToCell(39, -98, resolution), 12).map(id =>
        [id, 19, resolution * 10, 1, 2, 3, 4, 10, 1]
      );
      await page.route(`**/us/hex-r${resolution}.json`, route => route.fulfill({ json: { rows } }));
    }
    await page.goto("/near-me");
    const map = page.locator(".map-plot svg");
    const cells = map.locator("[data-cell]");
    await expect(cells).toHaveCount(469);
    await expect(cells.last().locator("title")).toHaveText("MII 40 · 10 listings");
    if (!fallback) expect(workers.length).toBeGreaterThan(0);
    // Hover a cell in the last batch, then leave the layer before using the keyboard.
    const reading = page.locator(".map-readout");
    await cells.last().hover();
    await expect(reading).toContainText("MII 40");
    await page.mouse.move(0, 0);
    await expect(reading).not.toContainText("MII 40");
    await map.press("Enter");
    await expect(page.locator(".map-readout")).toContainText("MII 40");
    await map.press("+");
    await map.press("+");
    await expect(cells.last().locator("title")).toHaveText("MII 50 · 10 listings");
    await map.press("Enter");
    await expect(page.locator(".map-readout")).toContainText("MII 50");
    await page.getByRole("button", { name: "Reset view" }).click();
    await expect(cells.last().locator("title")).toHaveText("MII 40 · 10 listings");
    await page.emulateMedia({ media: "print" });
    await expect(cells).toHaveCount(469);
  });
}
