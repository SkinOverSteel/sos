// SEO metadata guard: reads every prerendered page in .next/server/app and
// checks the <title> and meta description against search-result limits.
// Limits mirror SEO_LIMITS in src/lib/page-metadata.ts; keep them in sync.
//
//   npm run seo:check            report only (exit 0)
//   postbuild runs it with --strict, so a regression fails the build.
//   npm run seo:check -- --strict fail on any problem
//   npm run seo:check -- --json   machine-readable output
//
// Skips noindex pages (the Vault), redirect stubs and framework pages (/_*). Dynamic routes rendered on demand
// (city pages beyond the prerendered set) are not in the build output and are
// covered only by their template.

import { readFileSync, readdirSync, statSync } from "node:fs";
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

const pages = [];
for (const f of files) {
  const html = readFileSync(f, "utf8");
  const robots = metaContent(html, "name", "robots") ?? "";
  if (/noindex/.test(robots)) continue;
  if (html.includes("NEXT_REDIRECT;")) continue; // permanentRedirect stub
  const route = "/" + relative(ROOT, f).replace(/\.html$/, "").replace(/(^|\/)index$/, "");
  if (route.startsWith("/_")) continue; // framework pages (_not-found, _global-error)
  const t = html.match(/<title>([\s\S]*?)<\/title>/);
  const title = t ? decode(t[1]) : "";
  const desc = metaContent(html, "name", "description");
  pages.push({ route: route === "/" ? "/" : route.replace(/\/$/, ""), title, desc, issues: problems(title, desc) });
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
