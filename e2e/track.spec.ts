import { test, expect } from "@playwright/test";

test("public pages and local tool actions never initialize analytics", async ({page}) => {
  const requests: string[] = [];
  page.on("request", req => {
    if (/vercel-insights|vercel-scripts|_vercel\/(insights|speed-insights)/.test(req.url())) requests.push(req.url());
  });
  for (const path of ["/", "/learn/read-your-labs", "/directory", "/log", "/tools/appointment-sheet", "/tools/free-testosterone"]) {
    await page.goto(path);
    await expect(page.locator("main h1").first()).toBeVisible();
    expect(await page.evaluate(() => "va" in window || "vaq" in window)).toBe(false);
  }
  await page.locator("#totalT").fill("520");
  await page.locator("#shbg").fill("38");
  await page.getByRole("button", { name: "Calculate free T" }).click();
  await page.getByRole("button", { name: "Pin result" }).click();
  await expect(page.locator(".estimate-change")).toBeVisible();
  expect(await page.evaluate(() => "va" in window || "vaq" in window)).toBe(false);
  expect(requests).toEqual([]);
  expect(await page.context().cookies()).toEqual([]);
});
