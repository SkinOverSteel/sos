// Run against the production build so renamed routes, missing fragments and
// links to unpublished pages surface even if a click path is rarely tested.
import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";

const built = name => readFileSync(".next/server/app/" + name, "utf8");
const pages = new Set([...built("sitemap.xml.body").matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]));
const entries = JSON.parse(built("article-index.json.body"));
assert(entries.length > 0, "Empty search index");
const results = new Set();
const origin = "https://skinoversteel.com";
for (const item of entries) {
  const href = item.href ?? "/learn/" + item.slug;
  assert(!results.has(href), "Duplicate result " + href);
  results.add(href);
  const {pathname, hash} = new URL(href, origin);
  assert.equal(href, pathname + hash, "Expected a local search destination");
  assert(pages.has(origin + pathname), "Missing from sitemap " + pathname);
  const html = built(pathname.slice(1) + ".html");
  assert(html.includes('rel="canonical" href="' + origin + pathname + '"'), "Unexpected canonical " + pathname);
  if (hash) assert(html.includes('id="' + hash.slice(1) + '"'), "Missing section " + href);
}
console.log("Verified", results.size, "unique search destinations against the sitemap and rendered pages.");
