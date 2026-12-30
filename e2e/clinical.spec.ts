import { test, expect } from "@playwright/test";

test("primary navigation identifies the current page or parent section", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Primary" });
  const current = nav.locator("[aria-current]");
  await expect(current).toHaveCount(0);
  await nav.getByRole("link", { name: "Learn" }).click();
  await expect(current).toHaveAttribute("aria-current", "page");
  await expect(current).toHaveText("Learn");
  for (const [path, name] of [
    ["/learn/read-your-labs", "Learn"],
    ["/tools/assay-grader", "Tools"],
    ["/map", "Near me"],
    ["/log", "Tools"],
  ]) {
    await page.goto(path);
    await expect(current).toHaveText(name);
    await expect(current).toHaveAttribute("aria-current", "location");
  }
});

test("reading order keeps sources before one action and print omits the scene", async ({ page }) => {
  for (const slug of ["ed-workup", "morning-erections", "product-forms"]) {
    await page.goto("/learn/" + slug);
    await expect(page.locator(".night-scene h1")).toBeVisible();
    await expect(page.locator(".journal-sources + .next-reading")).toHaveCount(1);
    await expect(page.locator(".next-reading")).toHaveCount(1);
    await page.emulateMedia({media:"print"});
    await expect(page.locator(".night-scene img")).toBeHidden();
    await expect(page.locator(".safety-bar")).toBeHidden();
    await page.emulateMedia({media:"screen"});
  }
});

for (const [device, width] of [["phone", 375], ["desktop", 1280]] as const) {
  test(`${device} article and score panel visual regression`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const options = { animations: "disabled", maxDiffPixelRatio: 0.01 } as const;
    await page.goto("/learn/ed-workup");
    await page.evaluate(() => document.fonts.ready);
    await expect.soft(page.getByRole("banner")).toHaveScreenshot(`${device}-navigation.png`, options);
    await expect.soft(page.locator(".sos-takeaways")).toHaveScreenshot(`${device}-takeaways.png`, options);
    await expect.soft(page.locator(".journal-sources")).toHaveScreenshot(`${device}-sources.png`, options);
    await page.goto("/tools/erectile-function-score");
    for (const group of await page.locator(".shim-options").all()) {
      await group.locator("label").nth(2).click();
    }
    await page.getByRole("button", { name: "Read my score" }).click();
    await expect(page.locator(".shim-score")).toContainText("15");
    const bands = page.getByRole("group", { name: "SHIM scoring bands" });
    await expect(bands.locator("[aria-current]")).toHaveText("12–16 Mild to moderate");
    await expect.soft(bands).toHaveScreenshot(`${device}-score-bands.png`, options);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test("the evidence note is readable by keyboard on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/learn/pde5-long-term");
  const context = page.locator(".grade-context");
  await context.locator("summary").press("Enter");
  await expect(context.getByText(/nitrate contraindication/)).toBeVisible();
  await expect(page.locator(".journal-byline__dates")).toContainText("By the editorial desk");
  await expect(page.locator(".review-status")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("editing a SHIM answer requires a fresh score before replacing the packet", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 850 });
  await page.goto("/tools/erectile-function-score");
  const groups = page.locator(".shim-options");
  await expect(groups).toHaveCount(5);
  const score = page.getByRole("button", { name: "Read my score" });
  const packet = () => page.evaluate(() => JSON.parse(localStorage.getItem("sos_clinician_packet_v1")!).symptomBaseline);
  for (let i = 0; i < 5; i++) await groups.nth(i).locator("label").nth(i).click();
  await score.click();
  await page.locator(".shim-breakdown summary").press("Enter");
  await expect(page.locator(".shim-breakdown")).toContainText("1 + 2 + 3 + 4 + 5 = 15 / 25");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await groups.first().locator("label").last().click();
  await expect(page.locator(".shim-score")).toHaveCount(0);
  expect((await packet()).score).toBe(15);
  await score.click();
  await expect(page.locator(".shim-score")).toContainText("19");
  expect((await packet()).score).toBe(19);
});

test("a blocked packet write keeps the SHIM result printable without claiming a save", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException("Storage full", "QuotaExceededError"); };
  });
  await page.goto("/tools/erectile-function-score");
  const groups = page.locator(".shim-options");
  await expect(groups).toHaveCount(5);
  for (const group of await groups.all()) await group.locator("label").nth(2).click();
  await page.getByRole("button", { name: "Read my score" }).click();
  await expect(page.getByText(/browser couldn’t save/)).toBeVisible();
  await expect(page.getByText(/SHIM score added/)).toHaveCount(0);
  await expect(page.locator(".sos-letterhead")).toContainText("15");
});

// Temporary CI comparison of the two unchanged paper panels on Linux.
test("measure phone paper layout after the byline changes", async ({page}) => {
  await page.setViewportSize({width:375,height:900});
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/learn/ed-workup");
  await page.evaluate(() => document.fonts.ready);
  for (const sample of ["current", "original"]) {
    if (sample === "original") {
      await page.evaluate(() => {
        document.querySelector(".query-kicker")!.remove();
        document.querySelector(".opening-label")!.remove();
        document.querySelector(".feature h1")!.textContent = "You booked the first appointment";
        document.querySelector(".journal-byline__dates")!.firstChild!.textContent = "By ";
        document.querySelector(".journal-byline__dates a")!.textContent = "Skin Over Steel editorial desk";
        document.querySelector(".journal-byline__deck")!.textContent = "What to expect during an erectile function workup.";
      });
    }
    const layout = await page.evaluate(() => Array.from(document.querySelectorAll(".night-scene,.opening,.journal-byline__dates,.journal-byline__deck,.opening-label,.night-paper,.sos-takeaways,.journal-sources")).map(el => [el.className, el.getBoundingClientRect().top + scrollY, el.getBoundingClientRect().height, getComputedStyle(el).lineHeight]));
    console.log("paper-layout",sample,JSON.stringify(layout));
    if (sample === "current") {
      for (const [name,selector] of [["takeaways",".sos-takeaways"],["sources",".journal-sources"]]) {
        const bytes = await page.locator(selector).screenshot({ animations: "disabled" });
        const chunks = bytes.toString("base64").match(/.{1,1800}/g)!;
        chunks.forEach((part,i) => console.log("paper-panel",name,i,chunks.length,part));
      }
    }
  }
});
