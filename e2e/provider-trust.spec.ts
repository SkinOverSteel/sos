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
  await expect(page.getByText("Couldn't load the dataset. Try again.")).toBeVisible();
  await expect(page.getByText(/Nothing within 25 miles/)).toHaveCount(0);
  await page.locator(".care-lookup button").click();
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
  await expect(summary).toContainText("totals are equal");
  const extras = page.getByLabel(/Yearly extras/).first();
  await extras.fill("185.75");
  await expect(summary.locator("dt").first()).toHaveText("Defy Medical");
  await expect(summary.locator("dd").first()).toHaveText("$1,385.87");
  await expect(summary).toContainText("$185.75 separates");
  await extras.fill("12,30");
  await expect(extras).toHaveAttribute("aria-invalid","true");
  await expect(summary).not.toContainText("separates");
  await summary.getByRole("button", {name:"Clear all quotes"}).click();
  await expect(summary.locator("dd")).toHaveText(["Incomplete","Incomplete"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
