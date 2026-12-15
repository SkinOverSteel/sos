import { expect, test } from "@playwright/test";

test("map labels keep their screen size when resized and zoomed", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  // National HexMap mounts on /near-me (canonical care surface); /map is static.
  await page.goto("/near-me");
  const denver = page.locator(".map-plot text").filter({ hasText: /^Denver$/ });
  const screenSize = () => denver.evaluate(node =>
    parseFloat(getComputedStyle(node).fontSize) * (node as SVGTextElement).getScreenCTM()!.a
  );

  await expect.poll(screenSize).toBeCloseTo(12, 1);
  await page.getByRole("button", { name: "Zoom in" }).click();
  await expect.poll(screenSize).toBeCloseTo(12, 1);
  await page.setViewportSize({ width: 1120, height: 844 });
  await expect.poll(screenSize).toBeCloseTo(12, 1);
});

test("Texas keeps its westernmost city label inside the phone map", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/map/tx");
  const city = page.locator(".map-plot text").filter({ hasText: /^El Paso$/ });
  await expect.poll(() => city.evaluate(node => {
    const label = node.getBoundingClientRect();
    const plot = node.closest("svg")!.getBoundingClientRect();
    return label.left >= plot.left && label.right <= plot.right;
  })).toBe(true);
});
