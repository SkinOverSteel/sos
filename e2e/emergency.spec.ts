import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

for (const width of [320, 390, 1280]) {

  for (const path of ["/support", "/learn/priapism-clock", "/learn/penile-injections", "/learn/stuck-cock-ring"]) {
    test(`${path} at ${width}px shows emergency action without scrolling or scripts`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 320 ? 640 : 844 });
      await page.goto(path);
      const notice = page.locator("main [role=alert]");
      await expect(notice).toBeInViewport({ ratio: 1 });
      await expect(notice).toContainText("Go to the nearest emergency department now");
      if (path.endsWith("stuck-cock-ring")) {
        await expect(notice).toContainText("even if it doesn’t hurt");
        await expect(notice).not.toContainText(/hours|minutes/);
      } else {
        await expect(notice).toContainText("4 hours or longer");
        await expect(notice).toContainText("severe pain sooner");
        await expect(notice).toContainText("sickle cell disease");
      }
      // Rescue doses live on /support alone, below the emergency notice.
      if (path !== "/support") await expect(page.locator("main")).not.toContainText(/rescue ladder|pseudoephedrine|moment the event becomes ischemic/i);
      await expect(page.locator('meta[property="og:description"]')).toHaveAttribute("content", /emergency department now/i);
    });
  }
}
