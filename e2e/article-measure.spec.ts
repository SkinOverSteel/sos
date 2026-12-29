import { existsSync, readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";

const slugs = readdirSync("src/app/learn", { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && existsSync(`src/app/learn/${entry.name}/page.tsx`))
  .map((entry) => entry.name)
  .sort();

test("article bodies measure up to 68 characters and 720 pixels at 1440px", async ({ page }) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 1440, height: 900 });

  for (const slug of slugs) {
    const path = `/learn/${slug}`;
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const width = await page.locator(".night-paper .sos-reading__body").evaluate(el => el.getBoundingClientRect().width);
    expect(width, path).toBeLessThanOrEqual(720);
    const measures = await page.evaluate(() => {
      const blocks = [...document.querySelectorAll("article .sos-prose, article .sos-lead")]
        .filter((el) => !el.closest(".sos-figure__cap, .sos-card"));
      return blocks.map((el) => {
        const cs = getComputedStyle(el);
        const probe = document.createElement("span");
        probe.textContent = "0".repeat(62);
        probe.style.cssText = `position:absolute;visibility:hidden;white-space:pre;font:${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily};letter-spacing:${cs.letterSpacing}`;
        document.body.appendChild(probe);
        const ch = probe.getBoundingClientRect().width / 62;
        probe.remove();
        return {
          ch: el.getBoundingClientRect().width / ch,
          text: (el.textContent || "").trim().slice(0, 48),
        };
      });
    });
    expect(measures.length, path).toBeGreaterThan(0);
    for (const block of measures) {
      expect(block.ch, `${path} ${block.text}`).toBeGreaterThanOrEqual(60);
      expect(block.ch, `${path} ${block.text}`).toBeLessThanOrEqual(68.1);
    }
  }
});

test("tool pages keep the 760px shell", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const path of ["/tools/free-testosterone", "/tools/erectile-function-score", "/tools/treatment-cost"]) {
    await page.goto(path);
    const width = await page.locator("main .sos-container").evaluate((el) => el.getBoundingClientRect().width);
    expect(width, path).toBe(760);
  }
});
