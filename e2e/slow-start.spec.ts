import { expect, test } from "@playwright/test";

/** On a slow connection the page shows before its script runs. A control used then would lose its value. */
for (const [path, selector] of [["/near-me", ".care-lookup"], ["/tools/appointment-sheet", ".appointment-sheet"]]) {
  test(`${path} stays locked until it can keep what is typed`, async ({ page }) => {
    let release = () => {};
    const gate = new Promise<void>((resolve) => { release = resolve; });
    await page.route("**/_next/static/**/*.js", async (route) => { await gate; await route.continue(); });
    await page.goto(path, { waitUntil: "commit" });
    const form = page.locator(selector);
    await expect(form).toHaveAttribute("inert", "");
    release();
    await expect(form).not.toHaveAttribute("inert", "");
    const field = form.locator("input[type=text], input[inputmode=numeric], textarea").first();
    await field.pressSequentially("29621");
    await expect(field).toHaveValue("29621");
  });
}

test("the map shows where keyboard focus is", async ({ page }) => {
  await page.goto("/near-me");
  const map = page.locator(".map-plot > svg");
  await map.scrollIntoViewIfNeeded();
  await page.keyboard.press("Tab");
  await map.focus();
  await expect(map).toHaveCSS("outline-style", "solid");
  await expect(map).toHaveCSS("outline-width", "2px");
});

test("support says to leave early, without a home treatment", async ({ page }) => {
  await page.goto("/support");
  const main = page.locator("main");
  await expect(main).toContainText("Don’t wait for the four-hour mark to set out");
  await expect(main).toContainText("Don’t drive yourself");
  await expect(main).toContainText("Don’t put ice or cold water on your penis");
  await expect(main).not.toContainText(/squats|\bmg\b|\bmcg\b/i);
});
