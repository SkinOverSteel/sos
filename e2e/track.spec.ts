import { test, expect, type Page } from "@playwright/test";

/**
 * Click events. Locally the analytics script is absent, so `track()` calls
 * queue on window.vaq; the tests read that queue. Events describe the link
 * that was clicked and nothing the member typed.
 */
type Queued = [string, { name?: string; data?: Record<string, string> }];

async function events(page: Page) {
  const q = await page.evaluate(() => ((window as unknown as { vaq?: unknown[] }).vaq ?? []) as unknown[]);
  return (q as Queued[]).filter((e) => e[0] === "event").map((e) => e[1]);
}

test("the labs note reports which link was used", async ({ page }) => {
  await page.goto("/learn/read-your-labs");
  await page.locator("aside.sos-callout a[href='/labs#baseline']").click();
  await expect(page).toHaveURL(/\/labs#baseline$/);
  const ev = await events(page);
  expect(ev).toContainEqual({
    name: "labs_callout",
    data: { page: "/learn/read-your-labs", variant: "baseline", target: "checklists" },
  });
});

test("a directory outbound click names the listing and whether it is a referral", async ({ page, context }) => {
  // Keep the test offline: the outbound request itself is aborted.
  await context.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
  await page.goto("/directory");
  const link = page.locator("section#telemedicine a[data-track='directory_outbound']").first();
  await link.evaluate((a) => a.setAttribute("target", "_self"));
  await link.evaluate((a) => a.addEventListener("click", (e) => e.preventDefault()));
  await link.click();
  const ev = (await events(page)).filter((e) => e.name === "directory_outbound");
  expect(ev).toHaveLength(1);
  expect(ev[0].data?.category).toBe("telemedicine");
  expect(ev[0].data?.referral).toMatch(/^(yes|no)$/);
  expect(ev[0].data?.provider).toBeTruthy();
});

test("the homepage links to the lab checklists", async ({ page }) => {
  await page.goto("/");
  await page.locator("main a[href='/labs']").click();
  await expect(page).toHaveURL(/\/labs$/);
  expect(await events(page)).toContainEqual({ name: "labs_entry", data: { page: "/", from: "home" } });
});

test("the Log and the appointment sheet carry no tracked elements", async ({ page }) => {
  await page.goto("/log");
  await page.getByRole("button", { name: "Start a log" }).click();
  await page.getByLabel("Category").selectOption("trt");
  await page.getByLabel("Started").fill("2026-01-31");
  expect(await page.locator("main [data-track]").count()).toBe(0);
  await page.goto("/tools/appointment-sheet");
  expect(await page.locator("main [data-track]").count()).toBe(0);
});

test("analytics filters private pages and removes URL details before sending", async ({ page }) => {
  // Keep the SDK offline so its registered beforeSend callback stays in the queue.
  await page.route(/(vercel-scripts\.com|\/_vercel\/insights\/)/, route => route.abort());
  for (const path of ["/log", "/learn"]) {
    const response = await page.goto(path + "?note=private#result");
    expect(response?.headers()["referrer-policy"]).toBe("no-referrer");
    await expect.poll(() => page.evaluate(() => {
      type Filter = (event: { type: string; url: string }) => { url: string } | null;
      const queue = (window as unknown as { vaq?: [string, Filter][] }).vaq;
      const filter = queue?.find(([key]) => key === "beforeSend")?.[1];
      if (!filter) return "waiting";
      const event = filter({ type: "pageview", url: location.href });
      return event && event.url;
    })).toBe(path === "/log" ? null : new URL("/learn", page.url()).href);
  }
});

test("pinning estimates sends no user-entered details", async ({ page }) => {
  await page.route(/(vercel-scripts\.com|\/_vercel\/insights\/)/, route => route.abort());
  await page.goto("/tools/free-testosterone");
  await page.locator("#totalT").fill("547");
  await page.locator("#shbg").fill("35");
  await page.getByRole("button", { name: "Calculate free T" }).click();
  await page.getByRole("button", { name: "Pin result" }).click();
  expect((await events(page)).filter(e => e.name === "estimate_pinned")).toEqual([
    { name: "estimate_pinned", data: { tool: "free-testosterone" } },
  ]);
  await page.goto("/tools/treatment-cost");
  await page.locator("#tab").fill("3.45");
  await page.getByRole("button", { name: "Estimate the year" }).click();
  await page.getByRole("button", { name: "Pin estimate" }).click();
  const compared = (await events(page)).filter(e => e.name === "cost_compared");
  expect(compared).toHaveLength(1);
  expect(Object.keys(compared[0].data ?? {})).toHaveLength(0);
});
