import { test, expect } from "@playwright/test";
import { momentGroups } from "../src/lib/moment-groups";
import { articles } from "../src/lib/articles";
import { categories, published } from "../src/lib/reputation-vs-label/registry";

const hub = "/reputation-vs-label";

test("Learn, series and filters lead to published spotlights", async ({ page, request }) => {
  await page.goto("/learn");
  const link = `a[href="${hub}"]`;
  await expect(page.locator("main a[href='/after-hours']")).toBeVisible();
  await page.locator("main").locator(link).click();
  await expect(page).toHaveURL(hub);
  const cards = page.locator(".sos-lib__item");
  await expect(cards).toHaveCount(published.length);
  for (const [category, name] of Object.entries(categories)) {
    await page.getByRole("button", { name: new RegExp(name) }).click();
    await expect(cards).toHaveCount(published.filter(e => e.category === category).length);
  }
  const xml = await (await request.get("/sitemap.xml")).text();
  const urls = [...xml.matchAll(/<loc>https?:\/\/[^/]+(\/reputation-vs-label[^<]*)<\/loc>/g)].map(m => m[1]);
  expect(urls.sort()).toEqual([hub, ...published.map(e => hub + "/" + e.slug)].sort());
  expect((await request.get(hub + "/unpublished")).status()).toBe(404);
});

for (const entry of published) {
  test(`${entry.brand} compares both claims and mirrors its citations`, async ({ page }) => {
    expect(entry.reputation.length).toBeLessThanOrEqual(180);
    expect(entry.labelTruth.length).toBeLessThanOrEqual(180);
    await page.goto(hub + "/" + entry.slug);
    const article = page.locator("article");
    await expect(article).toContainText(entry.reputation);
    await expect(article).toContainText(entry.labelTruth);
    const blocks = (await article.locator('script[type="application/ld+json"]').allTextContents()).map(text => JSON.parse(text));
    const schema = blocks.find(block => block["@type"] === "MedicalWebPage");
    const trail = blocks.find(block => block["@type"] === "BreadcrumbList").itemListElement.map((crumb: { name: string }) => crumb.name);
    expect(trail).toEqual([...await article.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link").allTextContents(), await article.locator("h1").textContent()]);
    const links = await article.locator('a[href^="https"]').evaluateAll(nodes => nodes.map(n => n.getAttribute("href")));
    expect(links).toEqual(schema.citation.map((source: { url: string }) => source.url));
    expect(links[0]).toContain(entry.dailymedSetId);
    const columns = article.locator("section");
    for (const width of [1280, 320]) {
      await page.setViewportSize({ width, height: 900 });
      const [left, right] = await columns.evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().top));
      expect(left === right).toBe(width === 1280);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
  });
}

test("Sin Dept links to the nightlife guide and GHB story on a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(hub);
  const feature = page.getByRole("complementary", { name: /Sin Dept/ });
  await expect(feature).toContainText("Miami");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await feature.getByRole("link", { name: /Miami and Vegas/ }).click();
  await expect(page).toHaveURL("/learn/miami-vegas-after-dark");
  await expect(page.locator('article a[href="tel:911"]')).toBeVisible();
  await expect(page.locator('article a[href="tel:+18002221222"]')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.getByRole("link", { name: "Sin Dept." }).click();
  await feature.getByRole("link", { name: /Xyrem/ }).click();
  await expect(page).toHaveURL(hub + "/xyrem");
  await expect(page.locator("article")).toContainText("bodybuilders");
});

test("Miami After Hours separates the GHB history, label and emergency action", async ({ page }) => {
  await page.goto(hub);
  const collection = page.getByRole("region", { name: "Miami After Hours" });
  const paths = await collection.getByRole("link").evaluateAll(links => links.map(a => a.getAttribute("href")));
  expect(paths).toEqual(articles.filter(a => a.afterHoursSeries === "miami-after-hours").map(a => `/learn/${a.slug}`));
  await page.getByRole("link", { name: /supplement years/ }).click();
  await expect(page).toHaveURL("/learn/ghb-supplement-years");
  const article = page.locator("article");
  await expect(article).toContainText("health-food stores");
  await expect(article).toContainText("GHB alone can still cause coma or death");
  await expect(article.locator('a[href="tel:911"]')).toBeVisible();
  await article.getByRole("link", { name: "Read the Xyrem label comparison." }).click();
  await expect(page).toHaveURL(hub + "/xyrem");
});

test("readers can reach Sin Dept from sexual health and treatment articles", async ({ page, request }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const xml = await (await request.get("/sitemap.xml")).text();
  for (const [from, to] of [
    ["testosterone-therapy", "high-testosterone-low-desire"],
    ["alcohol-free-bodybuilder", "alcohol-exception"],
    ["sleep-and-erections", "south-beach-at-35"],
    ["low-desire-vs-ed", "bodybuilders-bedroom-paradox"],
    ["cialis-pre-workout", "cialis-generation"],
    ["lying-to-your-urologist", "sex-on-drugs"],
    ["product-forms", "original-biohackers"],
    ["trt-fertility", "fertility-bill"],
  ]) {
    await page.goto(`/learn/${from}`);
    const path = `/learn/${to}`;
    await page.locator(".night-head a[href='/learn']").click();
    await page.locator(`.moment-row[href="${path}"]`).click();
    await expect(page).toHaveURL(path);
    const group = momentGroups.find(g => g.slugs.includes(to))!;
    await expect(page.locator(`article a[href="/after-hours#${group.id}"]`)).toBeVisible();
    expect(xml).toContain(path + "</loc>");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
});

test("Chemsex has its own hub, library filter and article return links", async ({ page, request }) => {
  const paths = [
    "/learn/what-is-chemsex",
    "/learn/after-chemsex",
    "/learn/chemsex-and-your-clinician",
  ];
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(hub);
  await page.getByRole("link", { name: "Chemsex series" }).click();
  await expect(page).toHaveURL(hub + "#chemsex");
  const collection = page.getByRole("region", { name: "Chemsex" });
  expect(await collection.getByRole("link").evaluateAll(links => links.map(a => a.getAttribute("href")))).toEqual(paths);

  await page.goto("/learn");
  await page.locator(".library-filters summary").click();
  await page.getByRole("button", { name: "Chemsex" }).click();
  const results = page.locator(".moment-row");
  await expect(results).toHaveCount(paths.length);
  expect(await results.evaluateAll(links => links.map(a => a.getAttribute("href")).sort())).toEqual([...paths].sort());

  const xml = await (await request.get("/sitemap.xml")).text();
  for (const path of paths) {
    expect(xml).toContain(path + "</loc>");
    await page.goto(path);
    const article = page.locator("article");
    const group = momentGroups.find(g => g.slugs.includes(path.slice("/learn/".length)))!;
    await expect(article.getByRole("link", { name: "After Hours" })).toHaveAttribute("href", `/after-hours#${group.id}`);
    await expect(article.locator(".journal-sources a").first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
});
