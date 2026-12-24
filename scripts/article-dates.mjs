// Compare the dates we publish with git: when did the words a reader sees last
// change? Articles: the page's visible text, its FAQ, and its title, deck and
// grade against `updated`. Other pages: the files listed in PAGES against
// src/lib/page-dates.ts. Label spotlights: their text against `reviewed`.
// Needs full history (git fetch --unshallow). Exits 1 when a date is wrong.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { articles } from "../src/lib/articles.ts";
import { PAGE_DATES } from "../src/lib/page-dates.ts";

// Commits that touched every page without changing what an article says:
// shared components, the site-wide disclaimer, and moving citations into
// numbered markers.
const MECHANICAL = new Set([
  "d8bd464", "b1eeae9", "eee505a", "9c61fe0", "e19d9b9", "85af386", "4e7bab9", "1af8c4a", "407e31d",
  "aa8685c", "4b4fbaa", "e97a2ca", "10653be", "de39edc", "1e58ffb", "712af14", "717a90c",
]);
// Attributes and keys whose strings are markup, not reading text.
const MARKUP = new Set(["className", "style", "href", "id", "slug", "src", "variant", "key", "width", "height", "rel", "target", "url", "searchTitle", "searchDescription"]);

// Where each non-article page keeps its words. A component is listed when it
// holds text of its own; shared layout is not.
const PAGES = {
  "/support": ["src/app/support/page.tsx", "src/components/EmergencyNotice.tsx"],
  "/labs": ["src/app/labs/page.tsx", "src/lib/labs.ts"],
  "/log": ["src/app/log/page.tsx", "src/components/LogGuide.tsx", "src/components/LogTool.tsx"],
  "/prep-packet": ["src/app/prep-packet/page.tsx", "src/components/PrepPacketView.tsx"],
  "/tools": ["src/app/tools/page.tsx", "src/lib/tools.ts"],
  "/tools/erectile-function-score": ["src/app/tools/erectile-function-score/page.tsx", "src/components/ShimTool.tsx"],
  "/tools/free-testosterone": ["src/app/tools/free-testosterone/page.tsx", "src/components/FreeTestosteroneCalc.tsx"],
  "/tools/assay-grader": ["src/app/tools/assay-grader/page.tsx", "src/components/AssayGrader.tsx"],
  "/tools/treatment-cost": ["src/app/tools/treatment-cost/page.tsx", "src/components/TreatmentCostCalc.tsx"],
  "/tools/appointment-sheet": ["src/app/tools/appointment-sheet/page.tsx", "src/components/AppointmentSheet.tsx"],
  "/guides": ["src/app/guides/[topic]/page.tsx", "src/lib/topics.ts"],
  "/guides/labs-and-cost": ["src/app/guides/labs-and-cost/[slug]/page.tsx", "src/lib/lab-cost-guides.ts"],
  "/reputation-vs-label": ["src/app/reputation-vs-label/page.tsx", "src/lib/reputation-vs-label/registry.ts"],
  "/directory": ["src/app/directory/page.tsx", "src/lib/providers.ts"],
  "/near-me": ["src/app/near-me/page.tsx", "src/components/nearme/NearMeTool.tsx"],
  "/near-me/methodology": ["src/app/near-me/methodology/page.tsx"],
  "/methodology": ["src/app/methodology/page.tsx", "src/lib/grade-definitions.ts"],
  "/about": ["src/app/about/page.tsx"],
  "/series": ["src/app/series/page.tsx", "src/lib/after-hours.ts"],
  "/glossary": ["src/app/glossary/page.tsx"],
  "/authors": ["src/app/authors/page.tsx", "src/app/authors/[slug]/page.tsx"],
  "/accessibility": ["src/app/accessibility/page.tsx"],
  "/disclosure": ["src/app/disclosure/page.tsx"],
  "/privacy": ["src/app/privacy/page.tsx"],
};

const git = (...args) => execFileSync("git", args, {
  encoding: "utf8", maxBuffer: 1e8, env: { ...process.env, TZ: "UTC" }, stdio: ["ignore", "pipe", "ignore"],
});
if (git("rev-parse", "--is-shallow-repository").trim() === "true") {
  console.error("Shallow clone: run `git fetch --unshallow` first.");
  process.exit(2);
}

const parse = code => ts.createSourceFile("a.tsx", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const normalize = text => text
  .replace(/&(?:apos|rsquo);/g, "'").replace(/&[a-z]+;/g, " ").replace(/\[[\d,–\s-]+\]/g, " ")
  .toLowerCase().replace(/[^a-z0-9%<>]+/g, " ").trim();

// Strings in page code that are styling or identifiers rather than sentences.
const isProse = text => /[a-z]\S* +\S/i.test(text) && !/var\(|\d(?:px|r?em|fr|vw)\b/.test(text);

function pageText(code, keep = () => true) {
  const source = parse(code);
  const out = [];
  const walk = node => {
    if (ts.isImportDeclaration(node)) return;
    if (ts.isJsxSelfClosingElement(node) && node.tagName.getText(source) === "JsonLd") return;
    if (ts.isVariableDeclaration(node) && /^(metadata|jsonLd|articleDescription)$/.test(node.name.getText(source))) return;
    if ((ts.isJsxAttribute(node) || ts.isPropertyAssignment(node)) && MARKUP.has(node.name.getText(source))) return;
    if (ts.isJsxText(node) || (ts.isStringLiteralLike(node) && keep(node.text))) out.push(node.text);
    ts.forEachChild(node, walk);
  };
  walk(source);
  return normalize(out.join(" "));
}

/** slug → text for every entry of an array of records or a slug-keyed object. */
function records(code, fields) {
  const source = parse(code);
  const out = {};
  const walk = node => {
    if (fields && ts.isObjectLiteralExpression(node)) {
      const row = Object.fromEntries(node.properties
        .filter(p => ts.isPropertyAssignment(p) && ts.isStringLiteralLike(p.initializer))
        .map(p => [p.name.getText(source), p.initializer.text]));
      if (row.slug && row.grade) out[row.slug] = fields.map(f => normalize(row[f] ?? "")).join("|");
    }
    if (!fields && ts.isPropertyAssignment(node) && ts.isArrayLiteralExpression(node.initializer)) {
      out[node.name.text] = normalize(node.initializer.getText(source));
    }
    ts.forEachChild(node, walk);
  };
  walk(source);
  return out;
}

/** Every version of a file, each with the versions its commit started from. */
function history(file, read) {
  const at = commit => {
    try { return read(git("show", `${commit}:${file}`)); } catch { return undefined; }
  };
  const log = git("log", "--reverse", "--format=%h|%ad|%p", "--date=format-local:%Y-%m-%d", "--abbrev=7", "--", file);
  return log.trim().split("\n").filter(Boolean).flatMap(line => {
    const [commit, date, parents] = line.split("|");
    const value = at(commit);
    return value === undefined ? [] : [{ commit, date, value, before: parents.split(" ").filter(Boolean).map(at) }];
  });
}

/**
 * Latest non-mechanical day a commit changed `pick`. A merge counts only when
 * its text differs from every parent, so an edit keeps the day it was made.
 */
function changedOn(versions, pick) {
  let day = "";
  for (const { commit, date, value, before } of versions) {
    const after = pick(value);
    const earlier = before.map(v => v && pick(v));
    if (after && earlier.length && earlier.every(v => v && v !== after) && !MECHANICAL.has(commit) && date > day) day = date;
  }
  return day;
}

const library = history("src/lib/articles.ts", code => records(code, ["title", "deck", "grade"]));
const questions = history("src/lib/faqs.ts", code => records(code));
let wrong = 0;
for (const { slug, reviewed, updated } of articles) {
  const page = history(`src/app/learn/${slug}/page.tsx`, pageText);
  const day = [changedOn(page, v => v), changedOn(library, v => v[slug]), changedOn(questions, v => v[slug])].sort().at(-1);
  const expected = day > reviewed ? day : undefined;
  if (expected === updated) continue;
  wrong++;
  console.log(`${slug}: updated is ${updated ?? "unset"}, git says ${expected ?? "unset"} (reviewed ${reviewed})`);
}

const proseText = code => pageText(code, isProse);
const verbose = process.argv.includes("--verbose");
for (const path of new Set([...Object.keys(PAGES), ...Object.keys(PAGE_DATES)])) {
  const files = (PAGES[path] ?? []).map(file => ({ file, versions: history(file, proseText) }));
  const slug = path.split("/").at(-1);
  // Every page is at least as recent as the day it was added.
  const days = files.map(({ file, versions }) => ({ file, day: [versions[0]?.date ?? "", changedOn(versions, v => v)].sort().at(-1) }));
  if (path.startsWith("/tools/")) days.push({ file: "faqs", day: changedOn(questions, v => v[slug]) });
  if (verbose) console.log(path, days.map(d => `${d.day} ${d.file.split("/").at(-1)}`).join(", "));
  const expected = days.map(d => d.day).sort().at(-1);
  if (expected === PAGE_DATES[path]) continue;
  wrong++;
  console.log(`${path}: page-dates.ts says ${PAGE_DATES[path] ?? "nothing"}, git says ${expected ?? "nothing"}`);
}

const spotlights = git("ls-files", "src/app/learn/*/Article.tsx").trim().split("\n");
for (const file of spotlights) {
  const reviewed = readFileSync(file, "utf8").match(/export const reviewed = "([^"]+)"/)?.[1];
  const day = changedOn(history(file, proseText), v => v);
  if (day <= reviewed) continue;
  wrong++;
  console.log(`${file}: reviewed ${reviewed}, but its words changed ${day}`);
}
console.log(`Checked ${articles.length} articles, ${Object.keys(PAGES).length} pages and ${spotlights.length} label spotlights: ${wrong} with a different date.`);
if (wrong) process.exitCode = 1;
