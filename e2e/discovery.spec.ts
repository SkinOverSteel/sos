import { expect, test } from "@playwright/test";

test("short terms respect word boundaries and tool queries stay local", async ({page}) => {
  await page.goto("/");
  const requests: string[] = [];
  page.on("request", req => requests.push(req.url()));
  await page.getByRole("link",{name:"Search articles"}).click();
  const input = page.getByRole("combobox");
  const options = page.getByRole("option");
  await page.getByRole("button",{name:"ED",exact:true}).click();
  await expect(options.first()).toBeVisible();
  expect(await options.count()).toBeLessThan(50);
  await input.fill("How much does TRT cost?");
  await expect(options.first()).toContainText("cost");
  await expect(options.locator("a[href='/tools/treatment-cost']")).toBeAttached();
  await input.fill("blood work");
  await expect(options.filter({hasText:"Checklist"})).toHaveCount(3);
  await input.fill("free testosterone calculator");
  await expect(options.first().locator("a")).toHaveAttribute("href","/tools/free-testosterone");
  expect(requests.filter(url => /trt|testosterone|blood|search=|query=/i.test(url))).toEqual([]);
  await input.press("Enter");
  await expect(page).toHaveURL(/tools\/free-testosterone$/);
});

test("topic collections link back from the library and every listed article", async ({page}) => {
  await page.goto("/learn");
  const topics = await page.locator("#topics a").evaluateAll(links => links.map(a => a.getAttribute("href")!));
  expect(topics).toHaveLength(5);
  for (const path of topics) {
    await page.goto(path);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://skinoversteel.com"+path);
    const links = await page.locator(".topic ol a").evaluateAll(nodes => nodes.map(a => a.getAttribute("href")!));
    expect(links.length).toBeGreaterThanOrEqual(3);
    for (const url of links) {
      await page.goto(url);
      await expect(page.locator('a[href="'+path+'"]').first()).toBeVisible();
    }
  }
});
