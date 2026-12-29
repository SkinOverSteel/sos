import { expect, test } from "@playwright/test";

for (const slug of ["treatment-cost","free-testosterone","assay-grader","shim"]) {
  test(slug+" rejects native submission while scripts are loading", async ({page}) => {
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    await page.route("**/*.js*", async route => {
      if (route.request().resourceType() === "script") await gate;
      await route.continue();
    });
    await page.goto("/tools/"+slug,{waitUntil:"commit"});
    const form = page.locator("form.sos-frame__body");
    try {
      await expect(form).toHaveAttribute("inert","");
      const button = form.locator('button[type="submit"]');
      await button.evaluate(el => el.scrollIntoView());
      const box = await button.boundingBox();
      if (!box) throw Error("Submit control missing");
      await page.mouse.click(box.x+box.width/2,box.y+box.height/2);
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL("/tools/"+slug);
    } finally { release(); }
    await expect(form).not.toHaveAttribute("inert","");
  });
}

test("the former score route redirects to SHIM", async ({page}) => {
  await page.goto("/tools/erectile-function-score");
  await expect(page).toHaveURL("/tools/shim");
});
