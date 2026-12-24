// Compare each article's dates with git: when did the words a reader sees last
// change? Reads the page's visible text, its FAQ, and its title, deck and grade.
// Needs full history (git fetch --unshallow). Exits 1 when `updated` is wrong.
import { execFileSync } from "node:child_process";
import ts from "typescript";
import { articles } from "../src/lib/articles.ts";

// Commits that touched every page without changing what an article says:
// shared components, the site-wide disclaimer, and moving citations into
// numbered markers.
const MECHANICAL = new Set([
  "d8bd464", "b1eeae9", "eee505a", "9c61fe0", "e19d9b9", "85af386", "4e7bab9", "1af8c4a", "407e31d",
  "aa8685c", "4b4fbaa", "e97a2ca", "10653be", "de39edc", "1e58ffb", "712af14", "717a90c",
]);
// Attributes and keys whose strings are markup, not reading text.
const MARKUP = new Set(["className", "style", "href", "id", "slug", "src", "variant", "key", "width", "height", "rel", "target", "url"]);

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

function pageText(code) {
  const source = parse(code);
  const out = [];
  const walk = node => {
    if (ts.isImportDeclaration(node)) return;
    if (ts.isVariableDeclaration(node) && /^(metadata|jsonLd|articleDescription)$/.test(node.name.getText(source))) return;
    if ((ts.isJsxAttribute(node) || ts.isPropertyAssignment(node)) && MARKUP.has(node.name.getText(source))) return;
    if (ts.isJsxText(node) || ts.isStringLiteralLike(node)) out.push(node.text);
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

function history(file, read) {
  const log = git("log", "--reverse", "--no-merges", "--format=%h %ad", "--date=format-local:%Y-%m-%d", "--abbrev=7", "--", file);
  return log.trim().split("\n").filter(Boolean).flatMap(line => {
    const [commit, date] = line.split(" ");
    try { return [{ commit, date, value: read(git("show", `${commit}:${file}`)) }]; } catch { return []; }
  });
}

/** Latest non-mechanical day `pick` changed between two versions that both have it. */
function changedOn(versions, pick) {
  let day = "";
  for (let i = 1; i < versions.length; i++) {
    const [before, after] = [pick(versions[i - 1].value), pick(versions[i].value)];
    if (before && after && before !== after && !MECHANICAL.has(versions[i].commit) && versions[i].date > day) day = versions[i].date;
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
console.log(`Checked ${articles.length} articles, ${wrong} with a different date.`);
if (wrong) process.exitCode = 1;
