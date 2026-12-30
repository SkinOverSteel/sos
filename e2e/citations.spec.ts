import { articles } from "../src/lib/articles";
import { nextSteps } from "../src/lib/related";
import { SOURCES } from "../src/lib/sources";
import { SITE } from "../src/lib/site";
import { test, expect } from "@playwright/test";

/**
 * Citation coverage + drift guard (CLAUDE.md: the Open Floor is the SEO/AI-agent
 * surface, "citations" are part of its structured data). Every /learn article
 * with a visible "Sources" section must mirror those external links into its
 * MedicalWebPage `citation` JSON-LD, with the same set of URLs — so the
 * machine-readable evidence base can't silently fall out of sync with the prose
 * the reviewer actually vetted. Sourced from src/lib/sources.ts.
 */

test("article sources and the single next step match the published schema", async ({ page, request }) => {
  test.setTimeout(300_000);

  const xml = await (await request.get("/sitemap.xml")).text();
  const slugs = [...xml.matchAll(/<loc>https?:\/\/[^/]+\/learn\/([^/<]+)<\/loc>/g)].map((m) => m[1]);
  expect(slugs.length, "sitemap should list articles").toBeGreaterThan(40);

  const checked = new Set<string>();
  expect(new Set(slugs)).toEqual(new Set(Object.keys(nextSteps)));

  for (const slug of slugs) {
    await page.goto(`/learn/${slug}`);

    const ending = page.locator(".night-story .next-reading");
    const { href, label } = nextSteps[slug];
    await expect(ending).toHaveCount(1);
    await expect(ending).toHaveAttribute("href", href);
    await expect(ending).toHaveText(label + " →");
    expect(await ending.evaluate(el => el.previousElementSibling?.classList.contains("journal-sources")), slug).toBe(true);
    if (!checked.has(href)) {
      const [path, fragment] = href.split("#");
      const response = await request.get(path, { maxRedirects: 0 });
      expect(response.status(), href).toBe(200);
      if (fragment) expect(await response.text(), href).toContain(`id="${fragment}"`);
      checked.add(href);
    }

    const summary = articles.find((item) => item.slug === slug)?.summary;
    expect(summary, slug).toBeTruthy();
    const descriptions = await page.evaluate(() => {
      const schema = [...document.querySelectorAll('script[type="application/ld+json"]')]
        .map((node) => JSON.parse(node.textContent || "{}"))
        .find((item) => item["@type"] === "MedicalWebPage");
      return [
        document.querySelector('meta[name="description"]')?.getAttribute("content"),
        document.querySelector('meta[property="og:description"]')?.getAttribute("content"),
        document.querySelector('meta[name="twitter:description"]')?.getAttribute("content"),
        schema?.description,
        schema?.relatedLink,
      ];
    });
    expect.soft(descriptions, slug).toEqual([...Array(4).fill(summary), [SITE.url + href]]);

    // Check actual list rows in order, including names and URLs. Comparing
    // sets alone used to let a duplicate PMID and missing anchors pass.
    const sources = SOURCES[slug];
    const rows = page.locator(".journal-sources ol > li");
    await expect(rows, slug).toHaveCount(sources.length);
    await expect(rows.locator(".cite-back[href]"), slug).toHaveCount(sources.length);
    const audit = await page.evaluate(() => {
      const schema = [...document.querySelectorAll('script[type="application/ld+json"]')]
        .map(node => JSON.parse(node.textContent!)).find(s => s["@type"] === "MedicalWebPage");
      const markers = [...document.querySelectorAll<HTMLAnchorElement>("article a[data-citations]")];
      const visible = [...document.querySelectorAll<HTMLLIElement>(".journal-sources ol > li")].map(row => {
        const link = row.querySelector<HTMLAnchorElement>("a.source-title")!;
        return { title: link.innerText, url: link.getAttribute("href") };
      });
      const issues: string[] = [];
      const ids = [...document.querySelectorAll("[id]")].map(node => node.id);
      function unique(id: string) {
        if (!id || ids.filter(value => value === id).length !== 1) issues.push(id);
      }
      unique("sources");
      for (const marker of markers) {
        unique(marker.id);
        const refs = marker.dataset.citations!.split(" ");
        if (marker.hash !== "#citation-" + refs[0] || new Set(refs).size !== refs.length) issues.push(marker.id);
        for (const ref of refs) {
          if (!document.getElementById("citation-" + ref)?.matches(".journal-sources ol > li")) issues.push(ref);
        }
      }
      visible.forEach((_, i) => {
        const id = "citation-" + (i + 1);
        unique(id);
        const back = document.querySelector<HTMLAnchorElement>("#" + id + " .cite-back");
        const first = markers.find(a => a.dataset.citations!.split(" ").includes(String(i + 1)));
        if (!first || back?.hash !== "#" + first.id) issues.push("orphan " + id);
      });
      return { visible, issues, schema: schema?.citation };
    });
    expect.soft(audit.issues, slug).toEqual([]);
    expect.soft(audit.visible, slug).toEqual(sources);
    expect.soft(audit.schema, slug).toEqual(sources.map(({ title, url }) => ({ "@type": "CreativeWork", name: title, url })));
  }
});

test("a repeated reference returns to the passage that opened it", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/learn/delayed-ejaculation");
  const last = page.locator('a[data-citations="1"]').last();
  const back = page.locator("#citation-1 .cite-back");
  await expect(back).toHaveAttribute("href", /^#cite-/);
  await last.press("Enter");
  await expect(back).toBeVisible();
  await expect(back).toHaveAttribute("href", "#" + await last.getAttribute("id"));
  await back.press("Enter");
  await expect(last).toBeFocused();
  await expect(page.locator(".citation-hit")).toHaveCount(0);
  await page.goto("/learn/delayed-ejaculation#citation-2");
  await expect(back).toBeVisible();
  await expect(back).toHaveAttribute("href", "#" + await page.locator('a[data-citations="1"]').first().getAttribute("id"));
  await page.emulateMedia({ media: "print" });
  await expect(back).toBeHidden();
  await expect(page.locator(".source-disclosure")).toBeVisible();
});
