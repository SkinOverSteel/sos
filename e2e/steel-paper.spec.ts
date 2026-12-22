import { expect, test } from "@playwright/test";
import { articles } from "../src/lib/articles";

test("search uses the full library and supports keyboard navigation", async ({page}) => {
  await page.goto("/");
  const launcher = page.getByRole("link", { name: "Search articles" });
  await expect(launcher).toHaveAttribute("aria-keyshortcuts", "/");
  await page.keyboard.press("/");
  const search = page.getByRole("combobox", {name:"Search the library"});
  await expect(search).toBeFocused();
  await expect(page.getByRole("option")).toHaveCount(articles.length);
  await search.press("ArrowDown");
  await expect(search).toHaveAttribute("aria-activedescendant", "match-1");
  await search.press("ArrowUp");
  await expect(search).toHaveAttribute("aria-activedescendant", "match-0");
  await search.press("Escape");
  await expect(search).toBeHidden();
  await launcher.click();
  await search.fill("vonoprazan");
  await expect(page.getByRole("option").first()).toContainText("Treatment & pharmacology · Established");
  await search.press("Enter");
  await expect(page).toHaveURL(/learn\/acid-lineup$/);
});

test("article contents, citation cards, review record and questions work without scripts", async ({browser}) => {
  const page = await browser.newPage({javaScriptEnabled:false, viewport:{width:1440,height:900}});
  await page.goto("http://localhost:3111/learn/acid-lineup");
  const launcher = page.getByRole("link", { name: "Search articles" });
  await expect(launcher).toHaveAttribute("href", "/learn");
  await expect(launcher).not.toHaveAttribute("aria-keyshortcuts", "/");
  await expect(page.locator(".sos-toc a").first()).toBeVisible();
  await expect(page.locator(".grade-key")).toHaveCount(1);
  const marker = page.locator(".evidence-cite").first();
  await marker.locator("a").first().focus();
  await expect(marker.locator(".cite-card a").first()).toBeVisible();
  await expect(marker.locator(".cite-card a").first()).toHaveAttribute("rel",/noopener/);
  const question = page.locator("section[aria-label='Common questions'] details").first();
  await question.locator("summary").click();
  await expect(question.locator("p")).toBeVisible();
  await expect(page.locator(".review-strip a time")).toHaveAttribute("datetime","2026-12-21");
  await page.goto("http://localhost:3111/near-me");
  await expect(page.locator(".sos-metros__row:visible")).toHaveCount(20);
  await expect(page.locator("a[href='/map/new-york'].sos-metros__row")).toContainText("spans NJ, CT");
  await page.close();
});

test("mobile article deep links and citation cards survive deferred layout", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/learn/acid-lineup#alarm");
  await expect(page.locator("#alarm h2")).toBeInViewport();
  const marker = page.locator("article > section > .sos-prose .evidence-cite").last();
  const link = marker.locator(":scope > a");
  await link.focus();
  await expect(marker.locator(".cite-card")).toBeInViewport({ ratio: 0.95 });
  const target = await link.getAttribute("href");
  await link.press("Enter");
  await expect(page.locator(target!)).toBeInViewport();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("article > section").last()).toHaveCSS("content-visibility", "visible");
});

test("a citation range highlights every source and returns to its first mention", async ({page}) => {
  await page.goto("/learn/acid-lineup");
  const marker = page.locator('[data-citations="9 10 11"]').first();
  await expect(marker).toHaveAttribute("href","#citation-9");
  await expect(page.locator("#citation-11 .cite-back")).toBeVisible();
  await marker.press("Enter");
  await expect(page).toHaveURL(/#citation-9$/);
  await expect(page.locator(".citation-hit")).toHaveCount(3);
  for (const id of [9,10,11]) {
    await expect(page.locator("#citation-"+id)).toHaveClass(/citation-hit/);
  }
  const first = page.locator('[data-citations~="11"]').first();
  await page.locator("#citation-11 .cite-back").click();
  await expect(first).toBeFocused();
});
