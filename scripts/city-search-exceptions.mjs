// Keeps city pages that already earn search traffic out of the noindex rule.
//
// Reads Search Console exports (Performance > Pages, last 90 days, the
// Pages.csv inside the download) and rewrites
// src/data/nearme/search-exceptions.json. Only paths are written, never counts.
//
//   npm run cities:exceptions -- glp1-pages.csv trt-pages.csv
//   npm run cities:exceptions -- --clicks=1 --impressions=20 pages.csv
//
// Pass every export in one run: the list is replaced, not added to.

import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const num = (s) => Number(String(s ?? "").replace(/[",\s]/g, ""));

/** Splits one CSV line, allowing quoted fields such as "1,204". */
const cells = (line) => [...line.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map((m) => m[1] ?? m[2]);

/** City paths meeting either minimum. `?page=2` and `#` rows count toward their city. */
export function exceptionsFrom(csvs, known, { clicks = 1, impressions = 20 } = {}) {
  const totals = new Map();
  for (const csv of csvs) {
    const [head, ...lines] = csv.replace(/^\uFEFF/, "").split(/\r?\n/).filter(Boolean);
    const names = cells(head ?? "").map((h) => h.trim().toLowerCase());
    const c = names.indexOf("clicks"), i = names.indexOf("impressions");
    if (c < 0 || i < 0) throw new Error("Expected Clicks and Impressions columns. Use Pages.csv from the export.");
    // The same URL can appear in overlapping exports, so count each URL once.
    for (const line of lines) {
      const row = cells(line);
      if (!URL.canParse(row[0])) continue;
      const path = new URL(row[0]).pathname.replace(/\/$/, "");
      if (!known.has(path)) continue;
      if (!Number.isFinite(num(row[c])) || !Number.isFinite(num(row[i]))) throw new Error("Unreadable row: " + line);
      const urls = totals.get(path) ?? new Map();
      urls.set(row[0], [num(row[c]), num(row[i])]);
      totals.set(path, urls);
    }
  }
  return [...totals].filter(([, urls]) => {
    const rows = [...urls.values()];
    return rows.reduce((n, r) => n + r[0], 0) >= clicks || rows.reduce((n, r) => n + r[1], 0) >= impressions;
  }).map(([path]) => path).sort();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const files = args.filter((a) => !a.startsWith("--"));
  const options = {};
  for (const a of args.filter((x) => x.startsWith("--"))) {
    const [key, value] = a.slice(2).split("=");
    if (!["clicks", "impressions"].includes(key) || !(Number(value) > 0)) throw new Error("Unknown option " + a);
    options[key] = Number(value);
  }
  if (!files.length) throw new Error("Pass at least one Pages.csv export.");
  const cities = JSON.parse(readFileSync(new URL("../src/data/nearme/cities.json", import.meta.url), "utf8"));
  const known = new Set(cities.flatMap((c) => c.pages.map((k) => `/${k}/${c.state.toLowerCase()}/${c.slug}`)));
  const list = exceptionsFrom(files.map((f) => readFileSync(f, "utf8")), known, options);
  writeFileSync(new URL("../src/data/nearme/search-exceptions.json", import.meta.url), JSON.stringify(list, null, 2) + "\n");
  console.log(`Kept ${list.length} city pages for their search traffic.`);
}
