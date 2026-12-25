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

test("support prints sourced rescue doses that never delay the ER", async ({ page }) => {
  await page.goto("/support");
  const main = page.locator("main");
  await expect(main).toContainText("Don’t wait for the four-hour mark to set out");
  await expect(main).toContainText("Don’t drive yourself");
  await expect(main).toContainText("Don’t put ice or cold water on your penis");
  await expect(main).toContainText("Your prescriber’s sheet comes first");
  await expect(main).toContainText("pseudoephedrine 30 mg");
  await expect(main).toContainText("5 mg in the European guideline");
  await expect(main).toContainText("no more than 1 mL (1,000 mcg) in total within one hour");
  await expect(main).toContainText("Never let a step delay the ER");
  await expect(main).not.toContainText(/apply ice|ice pack/i);
  // The emergency instruction stays above every dose.
  const text = await main.innerText();
  expect(text.indexOf("Go to the nearest emergency department now")).toBeLessThan(text.indexOf("pseudoephedrine"));
});
