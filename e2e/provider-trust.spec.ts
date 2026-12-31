import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 375, height: 812 } });

test("quote totals distinguish missing fees from zero and stay local", async ({page}) => {
  await page.goto("/directory/compare?a=defy-medical&b=empower-pharmacy");
  const first = page.locator(".quote").first();
  await expect(first).toContainText("Clinician credentials");
  const monthly = first.getByLabel("Monthly cost (USD)");
  const fees = first.getByLabel("One-time fees (USD)");
  await monthly.fill("100.01");
  await expect(first.locator("output")).toHaveText(/Enter both/);
  await fees.fill("0");
  await expect(first.locator("output")).toHaveText("Year one · $1,200.12");
  await fees.fill("-1");
  await expect(first.locator("output")).toContainText("nonnegative");
  await fees.fill("15.98");
  await expect(first.locator("output")).toHaveText("Year one · $1,216.10");
  await expect(page.locator(".quote").last().locator("output")).toContainText("Enter both");
  await first.getByRole("button", {name:"Clear quote"}).click();
  await expect(fees).toHaveValue("");
  await expect(monthly).toHaveValue("");
  await monthly.fill("227.33");
  await page.reload();
  await expect(monthly).toHaveValue("");
});

test("a failed state file can be retried and a correction needs explicit submission", async ({page}) => {
  let calls = 0;
  const reports: unknown[] = [];
  await page.route("**/zips/296.json", route => route.fulfill({json:{"29621":[34.52,-82.64,"Anderson","SC"]}}));
  await page.route("**/pois/SC.json", route => {
    if (++calls === 1) return route.fulfill({status:503});
    return route.fulfill({json:[{
      id:"test1", n:"TEST OFFICE", a:"", c:"Anderson", st:"SC", z:"29621", k:"glp1",
      lat:34.52, lon:-82.64, cf:0.8, s:"npi", t:[], h:"", m:null, pr:{low:1,high:4,n:2},
    }]});
  });
  await page.route("**/api/near-me/submit", route => {
    reports.push(route.request().postDataJSON());
    return route.fulfill({status:202,json:{status:"pending"}});
  });
  await page.goto("/near-me#zip=29621");
  await expect(page.getByText("Couldn’t load the dataset. Try again.")).toBeVisible();
  await expect(page.getByText(/Nothing within 25 miles/)).toHaveCount(0);
  await page.getByRole("button", {name:"Find",exact:true}).click();
  const open = page.getByRole("button", {name:"Correct listing"});
  await expect(open).toBeVisible();
  await expect(page.getByText(/2 reports/)).toHaveCount(0);
  await open.click();
  const dialog = page.getByRole("dialog", { name:/Member report/ });
  await expect(dialog).toBeFocused();
  await expect(dialog.getByRole("button", {name:"Correction"})).toHaveAttribute("aria-pressed","true");
  await expect(dialog.getByRole("button", {name:"Send to moderation"})).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();
  await open.click();
  await dialog.getByLabel("What needs correcting?").fill("Office moved to another suite.");
  expect(reports).toHaveLength(0);
  await dialog.getByRole("button", {name:"Send to moderation"}).click();
  await expect(dialog.getByRole("status")).toContainText("Received");
  expect(reports).toHaveLength(1);
  expect(reports[0]).toMatchObject({poiId:"test1",kind:"glp1",reportType:"correction",monthlyUsd:null});
});

test("city visitors can review freshness and correct an individual address", async ({page}) => {
  await page.route("**/api/near-me/submit", route => route.fulfill({
    status:503, json:{error:"Reports are temporarily unavailable."},
  }));
  await page.goto("/glp1/sc/anderson");
  await expect(page).toHaveTitle(/GLP-1 care in Anderson, SC/);
  await expect(page.getByLabel("Before booking").getByRole("link")).toHaveCount(2);
  await expect(page.getByText(/Registry dataset dated/)).toBeVisible();
  await page.getByRole("button",{name:"Correct listing"}).first().click();
  const dialog = page.getByRole("dialog", {name:/Member report/});
  await expect(page.getByLabel("What needs correcting?")).toBeVisible();
  const close = dialog.getByRole("button", {name:"Close", exact:true});
  expect((await close.boundingBox())?.height).toBeLessThan(58);
  await dialog.getByRole("button", {name:"Closed",exact:true}).click();
  await dialog.getByRole("button", {name:"Send to moderation"}).click();
  await expect(dialog).toContainText("Reports are temporarily unavailable.");
  await expect(dialog).not.toContainText("Received");
  await dialog.getByRole("button", {name:"Price paid"}).click();
  await expect(dialog.getByLabel("Monthly, USD")).toBeVisible();
  await expect(dialog).not.toContainText("Reports are temporarily unavailable.");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test("the first-year summary accounts for extras and preserves provider order", async ({page}) => {
  await page.setViewportSize({width:320,height:800});
  await page.goto("/directory/compare?a=defy-medical&b=marek-health");
  const summary = page.getByRole("region", {name:"First-year totals"});
  const cards = page.locator(".quote");
  await expect(cards).toHaveCount(2);
  for (const quote of await cards.all()) {
    await quote.getByLabel("Monthly cost (USD)").fill("$100.01");
    await quote.getByLabel("One-time fees (USD)").fill("0");
  }
  await expect(summary).toContainText("same first-year subtotal");
  await expect(summary).not.toContainText("Break-even");
  const extras = page.getByLabel(/Yearly extras/).first();
  await extras.fill("185.75");
  await expect(summary.locator("dt").first()).toHaveText("Defy Medical");
  await expect(summary.locator("dd").first()).toHaveText("$1,385.87");
  await expect(summary).toContainText("Marek Health’s first-year subtotal is $185.75 lower than Defy Medical’s");
  await expect(summary).toContainText("An extra $185.75 in the first year");
  await expect(summary).not.toContainText("a month)");
  await extras.fill("12,30");
  await expect(extras).toHaveAttribute("aria-invalid","true");
  await expect(summary).not.toContainText("lower than");
  await summary.getByRole("button", {name:"Clear all quotes"}).click();
  await expect(summary.locator("dd")).toHaveText(["Incomplete","Incomplete"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("a city link asks for the visitor's ZIP instead of using an office address", async ({page}) => {
  const lookups: string[] = [];
  await page.route("**/zips/*.json", route => {
    lookups.push(route.request().url());
    return route.fulfill({json:{}});
  });
  await page.goto("/glp1/sc/anderson");
  await page.getByRole("link",{name:"Search by your ZIP code"}).click();
  await expect(page).toHaveURL("/near-me#nm-zip");
  const zip = page.getByLabel("US ZIP code");
  await expect(zip).toBeFocused();
  await expect(zip).toHaveValue("");
  expect(lookups).toEqual([]);
});

test("a later ZIP wins even when the previous lookup finishes last", async ({page}) => {
  let finish!: () => void;
  const delay = new Promise<void>(resolve => { finish = resolve; });
  await page.route("**/zips/752.json", async route => {
    await delay;
    await route.fulfill({json:{"75201":[32.79,-96.8,"Dallas","TX"]}});
  });
  await page.route("**/zips/296.json", route => route.fulfill({
    json:{"29621":[34.52,-82.64,"Anderson","SC"]},
  }));
  await page.route("**/pois/*.json", route => route.fulfill({json:[]}));
  const old = page.waitForRequest("**/zips/752.json");
  await page.goto("/near-me?zip=75201");
  await old;
  const zip = page.getByLabel("US ZIP code");
  await zip.fill("29621");
  await zip.press("Enter");
  await expect(page).toHaveURL("/near-me#zip=29621");
  const done = page.waitForResponse("**/zips/752.json");
  finish();
  await (await done).finished();
  await page.getByRole("button",{name:/Skip map to listings/}).click();
  await expect(page.locator(".care-results")).toBeFocused();
  await expect(page.locator(".care-results")).toContainText("Anderson, SC");
  await expect(page).toHaveURL("/near-me#zip=29621");
  await page.getByRole("button",{name:"Clear search"}).click();
  await expect(page).toHaveURL("/near-me");
  await expect(zip).toHaveValue("");
  await expect(zip).toBeFocused();
  await expect(page.locator(".care-results")).toHaveCount(0);
});

test("the print worksheet uses validated amounts and flags incomplete quotes", async ({page}) => {
  await page.goto("/directory/compare?a=defy-medical&b=marek-health&c=empower-pharmacy");
  const cards = page.locator(".quote");
  await expect(cards).toHaveCount(3);
  await cards.first().getByLabel("Monthly cost (USD)").fill("$105.00");
  await cards.first().getByLabel("One-time fees (USD)").fill("75");
  await cards.first().getByLabel(/Yearly extras/).fill("160");
  await cards.nth(1).getByLabel("Monthly cost (USD)").fill("invalid private text");
  await cards.last().getByLabel("Monthly cost (USD)").fill("0");
  await cards.last().getByLabel("One-time fees (USD)").fill("0");
  const sheet = page.locator(".quote-print");
  await expect(sheet).toBeHidden();
  await page.emulateMedia({media:"print"});
  await expect(sheet).toBeVisible();
  await expect(page.locator(".quote-grid")).toBeHidden();
  await expect(sheet.locator(".quote-costs tr").last().locator("td")).toHaveText(["$1,495.00","Incomplete","$0.00"]);
  await expect(sheet).toContainText("Check amount");
  await expect(sheet).not.toContainText("invalid private text");
  await expect(sheet).toContainText("A pharmacy quote may cover medication alone");
  await expect(sheet).not.toContainText("lower than");
  await page.emulateMedia({media:"screen"});
  await expect(cards.first().getByLabel("Monthly cost (USD)")).toHaveValue("$105.00");
});

for (const width of [320, 1440]) {
  test(`quote coverage, question edits and the printout agree at ${width}px`, async ({page}) => {
    await page.setViewportSize({ width, height: 820 });
    await page.goto("/directory/compare?a=defy-medical&b=marek-health");
    const cards = page.locator(".quote");
    await expect(cards).toHaveCount(2);
    for (const [index, card] of (await cards.all()).entries()) {
      await card.getByLabel("Monthly cost (USD)").fill(index ? "110" : "100");
      await card.getByLabel("One-time fees (USD)").fill("0");
    }
    const summary = page.getByRole("region", {name:"First-year totals"});
    await expect(summary).toContainText("Defy Medical’s first-year subtotal is $120.00 lower than Marek Health’s");
    await expect(summary).toContainText("Yearly extras unconfirmed");
    const first = cards.first();
    await first.getByLabel(/Yearly extras/).fill("999");
    await first.getByLabel("Itemize extras").check();
    await first.getByLabel("Medication", {exact:true}).selectOption("monthly");
    await first.getByLabel("Medication per month (USD)").fill("15");
    await first.getByLabel("Lab work", {exact:true}).selectOption("yearly");
    await first.getByLabel("Lab work per year (USD)").fill("60");
    await first.getByLabel("Appointments", {exact:true}).selectOption("included");
    await first.getByLabel("Supplies", {exact:true}).selectOption("excluded");
    await expect(first.locator("output")).toHaveText("Year one · $1,440.00");
    const difference = summary.locator(".quote-difference");
    await expect(difference).toContainText("Marek Health’s first-year subtotal is $120.00 lower than Defy Medical’s");
    await expect(difference).toContainText("Partial comparison");
    await expect(difference).toContainText("−$240.00");
    await expect(difference).toContainText("+$120.00");
    await expect(difference).toContainText("($10.00 a month) for Marek Health");
    await expect(first).toContainText("$120.00 avg/mo");
    await expect(summary).toContainText("Supplies excluded");
    await first.getByText("Questions before booking").click();
    const questions = first.getByLabel("Questions for Defy Medical");
    await expect(questions).toHaveValue(/accreditation/);
    await questions.fill("What is included?\nCan I cancel online?");
    await first.getByLabel("Medication per month (USD)").fill("20");
    await expect(questions).toHaveValue(/cancel online/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.emulateMedia({media:"print"});
    const sheet = page.locator(".quote-print");
    await expect(sheet).toBeVisible();
    await expect(sheet).toContainText("Can I cancel online?");
    await expect(sheet).toContainText("$1,500.00");
    await expect(sheet.locator(".quote-difference")).toContainText("$180.00 lower than Defy Medical’s");
    await expect(sheet.locator(".quote-difference")).toContainText("($15.00 a month) for Marek Health");
    await expect(sheet).not.toContainText("999");
    await page.emulateMedia({media:"screen"});
    await first.getByRole("button", {name:"Reset suggestions"}).click();
    await expect(questions).toHaveValue(/accreditation/);
    await first.getByLabel("Itemize extras").uncheck();
    await expect(first.locator("output")).toHaveText("Year one · $2,199.00");
    await page.reload();
    await expect(first.getByLabel("Monthly cost (USD)")).toHaveValue("");
    await expect(first.getByLabel("Itemize extras")).not.toBeChecked();
  });
}
