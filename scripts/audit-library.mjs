// Run after npm run build with Playwright Chromium installed. Parse the prerendered
// DOM offline, before hydration. Keep automatic recommendations separate from prose.
import { chromium } from "@playwright/test";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

const root = ".next/server/app";
const routes = ["/", "/learn", "/tools", "/log", "/labs", "/support", "/near-me",
  "/directory", "/prep-packet", "/about", "/methodology", "/disclosure", "/authors/editorial-desk"];
for (const folder of ["learn", "tools", "guides/labs-and-cost"]) {
  for (const file of (await readdir(join(root, folder))).sort()) {
    if (file.endsWith(".html")) routes.push("/" + folder + "/" + file.slice(0, -5));
  }
}
const sitemap = await readFile(join(root, "sitemap.xml.body"), "utf8");
const listed = new Set(Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), m => new URL(m[1]).pathname));
const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM });
const pages = {};
try {
  const page = await browser.newPage();
  await page.route("**/*", route => route.abort());
  for (const route of routes) {
    const html = await readFile(join(root, (route === "/" ? "index" : route) + ".html"), "utf8");
    pages[route] = await page.evaluate(({ html, route }) => {
      const doc = new DOMParser().parseFromString(html, "text/html");
      const main = doc.querySelector("main");
      if (!main) throw Error("Missing main on " + route);
      const ld = [...doc.querySelectorAll('script[type="application/ld+json"]')]
        .map(s => JSON.parse(s.textContent));
      const article = ld.find(s => s.reviewedBy);
      const unique = values => [...new Set(values)].sort();
      const anchors = [...main.querySelectorAll("a[href]")].map(a => {
        const u = new URL(a.getAttribute("href"), "https://skinoversteel.com" + route);
        const kind = a.closest('nav[aria-label="Related reading"]') ? "related"
          : a.closest(".sos-home__panel") ? "utility"
          : a.closest("nav,footer,.journal-byline") ? "navigation" : "content";
        return { kind, url: u.origin === "https://skinoversteel.com" ? u.pathname + u.hash : u.href };
      });
      const links = kind => unique(anchors.filter(a => a.kind === kind && a.url.startsWith("/"))
        .map(a => a.url.split("#")[0]).filter(path => path !== route));
      return {
        title: doc.title,
        description: doc.querySelector('meta[name="description"]')?.content,
        ogUrl: doc.querySelector('meta[property="og:url"]')?.content,
        canonical: doc.querySelector('link[rel="canonical"]')?.getAttribute("href"),
        grade: main.querySelector(".article-review-band .evidence-badge")?.textContent.trim(),
        cited: unique((article?.citation || []).map(c => c.url)),
        visible: unique(anchors.filter(a => a.url.startsWith("https:") || a.url.startsWith("http:")).map(a => a.url)),
        internal: unique(anchors.filter(a => a.url.startsWith("/")).map(a => a.url.split("#")[0])),
        content: links("content"), related: links("related"), utility: links("utility"),
        forms: unique([...main.querySelectorAll("form[action]")].map(f => f.getAttribute("action"))),
        support: !!doc.querySelector('header a[href="/support"]'),
        fragments: unique(anchors.filter(a => a.url.startsWith("/") && a.url.includes("#")).map(a => a.url)),
        ids: unique([...doc.querySelectorAll("[id]")].map(e => e.id)),
      };
    }, { html, route });
  }
} finally {
  await browser.close();
}
const articles = routes.filter(r => r.startsWith("/learn/"));
const brokenFragments = [], unresolved = new Set();
for (const [path, p] of Object.entries(pages)) {
  for (const url of p.fragments) {
    const [target, id] = url.split("#");
    if (pages[target] && id && !pages[target].ids.includes(decodeURIComponent(id))) brokenFragments.push([path, url]);
  }
  p.inSitemap = listed.has(path);
  p.incoming = routes.filter(r => r !== path && pages[r].internal.includes(path));
  for (const url of p.internal) if (!pages[url]) unresolved.add(url);
}
for (const p of Object.values(pages)) delete p.ids;
for (const path of articles) {
  const p = pages[path];
  p.inContent = articles.filter(a => pages[a].content.includes(path));
  p.inRelated = articles.filter(a => pages[a].related.includes(path));
  p.absentCitations = p.cited.filter(url => !p.visible.includes(new URL(url).href));
}
const mismatchedSocialUrls = routes.filter(r => pages[r].ogUrl &&
  pages[r].ogUrl.replace(/\/$/, "") !== pages[r].canonical?.replace(/\/$/, ""));
const noArticleLinks = articles.filter(r => !pages[r].inContent.length && !pages[r].inRelated.length);
console.log(JSON.stringify({ articleCount: articles.length, noArticleLinks, mismatchedSocialUrls,
  missingFromSitemap: routes.filter(r => !pages[r].inSitemap), brokenFragments,
  outsideSample: [...unresolved].sort(), pages }, null, 2));
