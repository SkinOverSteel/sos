import { expect, test } from "@playwright/test";

test("short terms respect word boundaries and tool queries stay local", async ({page}) => {
  await page.goto("/learn");
  const requests: string[] = [];
  page.on("request", req => requests.push(req.url()));
  await page.getByRole("link",{name:"Search articles"}).click();
  const input = page.getByRole("combobox",{name:"Search the library"});
  const options = page.getByRole("listbox").getByRole("option");
  await page.getByRole("button",{name:"ED",exact:true}).click();
  await expect(options.first()).toBeVisible();
  await expect(options.first()).toHaveAttribute("href","/learn/erectile-function-signal");
  await input.fill("How much does TRT cost?");
  await expect(options.first()).toContainText("cost");
  await expect(page.locator("[role=option][href='/tools/treatment-cost']")).toBeAttached();
  await input.fill("blood work");
  await expect(options.filter({hasText:"Checklist"})).toHaveCount(3);
  await page.addScriptTag({path:"node_modules/axe-core/axe.min.js"});
  const issues = await page.evaluate(async () => {
    // @ts-expect-error axe is injected above
    return (await window.axe.run(document.querySelector("dialog[open]"))).violations;
  });
  expect(issues).toEqual([]);
  await input.fill("free testosterone calculator");
  await expect(options.first()).toHaveAttribute("href","/tools/free-testosterone");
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

test("brand and generic names find the same label and closing clears private terms", async ({page}) => {
  await page.setViewportSize({width:320,height:700});
  await page.goto("/learn");
  const open = page.getByRole("link",{name:"Search articles"});
  await open.click();
  const box = page.getByRole("combobox",{name:"Search the library"});
  const first = page.getByRole("listbox").getByRole("option").first();
  for (const name of ["Viagra","sildenafil"]) {
    await box.fill(name);
    await expect(first).toHaveAttribute("href","/reputation-vs-label/viagra");
  }
  await page.getByRole("button",{name:"Medications",exact:true}).click();
  await expect(box).toBeFocused();
  await expect(page.getByRole("listbox").getByRole("option")).toHaveCount(1);
  await box.press("Escape");
  await expect(open).toBeFocused();
  await open.click();
  await expect(box).toHaveValue("");
  await box.fill("what blood work do I need for low T");
  await expect(first).toHaveAttribute("href","/labs#baseline");
  await box.fill("sex hormone binding globulin");
  await expect(page.locator('[role=option][href="/tools/free-testosterone"]')).toBeAttached();
});

test("retry keeps the query in the dialog and recovers from a broken index", async ({page}) => {
  let calls = 0;
  await page.route("**/article-index.json", route => {
    calls++;
    if (calls === 1) return route.fulfill({status:503});
    if (calls === 2) return route.fulfill({json:[{title:"Incomplete"}]});
    return route.continue();
  });
  await page.goto("/learn");
  await page.getByRole("link",{name:"Search articles"}).click();
  const input = page.getByRole("combobox",{name:"Search the library"});
  const retry = page.getByRole("button", {name:"Retry search"});
  await input.fill("fertility goals");
  await retry.click();
  await retry.click();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue("fertility goals");
  await expect(page.getByRole("listbox").getByRole("option").first()).toHaveAttribute("href","/guides/trt-costs");
  await input.press("Escape");
  await page.keyboard.press("/");
  await expect(input).toHaveValue("");
  expect(calls).toBe(3);
});
