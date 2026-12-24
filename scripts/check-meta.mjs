// SEO metadata guard: reads every prerendered page in .next/server/app and
// checks the <title> and meta description against search-result limits, that
// the page names its own canonical and og:url and has a share image, and that
// the sitemap lists it with the same date its structured data gives. With
// VAULT_ENABLED off it also fails if any built page or payload names the Vault.
// Limits mirror SEO_LIMITS in src/lib/page-metadata.ts; keep them in sync.
//
//   npm run seo:check            report only (exit 0)
//   npm run seo:check -- --strict fail on any problem
//   npm run seo:check -- --json   machine-readable output
//
// Skips noindex pages (the Vault), redirect stubs and framework pages (/_*). Dynamic routes rendered on demand
// (city pages beyond the prerendered set) are not in the build output and are
// covered only by their template.

import { globSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = ".next/server/app";
const LIMITS = { titleMax: 60, descMin: 110, descMax: 160 };
const strict = process.argv.includes("--strict");
const json = process.argv.includes("--json");

function walk(dir, out = []) {
  let entries;
  try { entries = readdirSync(dir); } catch { return out; }
  for (const e of entries) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (p.endsWith(".html")) out.push(p);
  }
  return out;
}

const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'")
   .replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim();

function attr(tag, name) {
  const m = tag.match(new RegExp(`\\b${name}="([^"]*)"`));
  return m ? decode(m[1]) : undefined;
}

function metaContent(html, key, value) {
  for (const tag of html.match(/<meta\b[^>]*>/g) ?? []) {
    if (attr(tag, key) === value) return attr(tag, "content");
  }
  return undefined;
}

const ORIGIN = "https://skinoversteel.com";
// The national map renders the same content as /near-me and defers to it.
const DEFERS_TO = { "/map": "/near-me" };

// Routes with an opengraph-image.tsx of their own, as patterns ([slug] → any segment).
const OWN_CARDS = globSync("src/app/**/opengraph-image.tsx")
  .map(file => file.replace(/^src\/app|\/?opengraph-image\.tsx$/g, "")).filter(Boolean)
  .map(path => new RegExp(`^${path.replace(/\[[^\]]+\]/g, "[^/]+")}$`));

/** path → lastmod day ("" when missing), from the built sitemap. */
function sitemapDates() {
  const xml = readFileSync(join(ROOT, "sitemap.xml.body"), "utf8");
  return new Map([...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, entry]) => [
    entry.match(/<loc>([^<]+)/)[1].slice(ORIGIN.length) || "/",
    entry.match(/<lastmod>([^<]+)/)?.[1].slice(0, 10) ?? "",
  ]));
}

function structuredDates(html) {
  return [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap(([, json]) => { const data = JSON.parse(json); return data["@graph"] ?? [data]; })
    .map(node => node.dateModified).filter(Boolean);
}

export function identityProblems(route, html, dates) {
  const out = [];
  const target = DEFERS_TO[route] ?? route;
  const expected = ORIGIN + (target === "/" ? "" : target);
  const link = (html.match(/<link\b[^>]*>/g) ?? []).find(tag => attr(tag, "rel") === "canonical");
  const canonical = link && attr(link, "href");
  if (canonical !== expected) out.push(`canonical: ${canonical ?? "missing"}`);
  const ogUrl = metaContent(html, "property", "og:url");
  if (ogUrl !== expected) out.push(`og:url: ${ogUrl ?? "missing"}`);
  const image = metaContent(html, "property", "og:image");
  if (!image) out.push("og:image: missing");
  // Next adds a hash to a route's own card; SITE_CARD has none. Home owns the site card.
  else if (route !== "/" && image === `${ORIGIN}/opengraph-image` && OWN_CARDS.some(own => own.test(route))) out.push("og:image: site card hides this route's own opengraph-image.tsx");
  if (!metaContent(html, "name", "twitter:image")) out.push("twitter:image: missing");
  if (target !== route) return out;
  if (!dates.has(route)) out.push("sitemap: not listed");
  else if (!dates.get(route)) out.push("sitemap: no lastmod");
  for (const day of structuredDates(html)) {
    if (day !== dates.get(route)) out.push(`dateModified ${day} but sitemap lastmod ${dates.get(route) || "missing"}`);
  }
  return out;
}

export function problems(title, desc) {
  const out = [];
  if (!title) out.push("title: empty");
  else if (title.length > LIMITS.titleMax) out.push(`title ${title.length} > ${LIMITS.titleMax}`);
  if (title && (title.match(/ \| /g) ?? []).length > 1) out.push("title: repeated ' | '");
  if (!desc) out.push("description: missing");
  else if (desc.length > LIMITS.descMax) out.push(`description ${desc.length} > ${LIMITS.descMax}`);
  else if (desc.length < LIMITS.descMin) out.push(`description ${desc.length} < ${LIMITS.descMin}`);
  return out;
}

const files = walk(ROOT);
if (files.length === 0) {
  console.error("seo:check: no prerendered HTML in .next/server/app — run `npm run build` first.");
  process.exit(1);
}

const dates = sitemapDates();
const pages = [];
for (const f of files) {
  const html = readFileSync(f, "utf8");
  const robots = metaContent(html, "name", "robots") ?? "";
  if (/noindex/.test(robots)) continue;
  if (html.includes("NEXT_REDIRECT;")) continue; // permanentRedirect stub
  const route = "/" + relative(ROOT, f).replace(/\.html$/, "").replace(/^index$/, "");
  if (route.startsWith("/_")) continue; // framework pages (_not-found, _global-error)
  const t = html.match(/<title>([\s\S]*?)<\/title>/);
  const title = t ? decode(t[1]) : "";
  const desc = metaContent(html, "name", "description");
  const issues = [...problems(title, desc), ...identityProblems(route, html, dates)];
  // A link to our revenue source needs its disclosure on the same page.
  const body = html.replace(/<script\b[\s\S]*?<\/script>/g, "");
  if (/href="https:\/\/hormonepanel\.com/.test(body) && !/sister site/.test(body)) issues.push("links to hormonepanel.com without saying it is our sister site (PanelDisclosure)");
  pages.push({ route, title, desc, issues });
}

// Duplicates across indexable pages.
for (const key of ["title", "desc"]) {
  const seen = new Map();
  for (const p of pages) if (p[key]) seen.set(p[key], [...(seen.get(p[key]) ?? []), p.route]);
  for (const [, routes] of seen) {
    if (routes.length < 2) continue;
    for (const p of pages.filter((x) => routes.includes(x.route))) {
      p.issues.push(`duplicate ${key === "desc" ? "description" : "title"} (${routes.length} pages)`);
    }
  }
}

pages.sort((a, b) => a.route.localeCompare(b.route));
// City pages render on demand, so their dates are only visible here.
const undated = [...dates].filter(([, day]) => !day).map(([path]) => path);
if (undated.length) pages.push({ route: "/sitemap.xml", title: "", desc: "", issues: [`${undated.length} entries without lastmod, first ${undated[0]}`] });
// Dark launch: with the flag off, nothing a visitor or crawler can fetch names
// the Vault. Covers pages, their client-navigation payloads and text routes.
if (process.env.VAULT_ENABLED !== "true") {
  for (const f of globSync(`${ROOT}/**/*.{html,rsc,body,meta}`)) {
    const hit = readFileSync(f, "utf8").match(/.{0,40}vault.{0,40}/i);
    if (hit) pages.push({ route: "/" + relative(ROOT, f), title: "", desc: "", issues: [`names the Vault with VAULT_ENABLED off: ${hit[0].trim()}`] });
  }
}
const failing = pages.filter((p) => p.issues.length);

if (json) {
  console.log(JSON.stringify({ checked: pages.length, failing }, null, 2));
} else {
  for (const p of failing) {
    console.log(`${p.route}\n  ${p.issues.join(" · ")}\n  T: ${p.title}\n  D: ${p.desc ?? "(none)"}`);
  }
  console.log(`\nseo:check: ${failing.length} of ${pages.length} indexable pages have problems.`);
}
if (strict && failing.length) process.exit(1);
