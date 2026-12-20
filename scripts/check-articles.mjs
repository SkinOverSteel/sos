// Check publishing requirements before Next builds either CI job.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import ts from "typescript";
import { articles } from "../src/lib/articles.ts";
import { validateCta } from "../src/lib/content/schema.ts";
import { SOURCES } from "../src/lib/sources.ts";

const errors = [];
const slugs = new Set();
for (const { slug, cta } of articles) {
  if (cta !== undefined) validateCta(cta);
  if (slugs.has(slug)) errors.push(`${slug}: duplicate article slug`);
  slugs.add(slug);
}

// Read literal keys without executing the test or silently collapsing duplicates.
function keys(file, name) {
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest);
  const object = name
    ? source.statements.filter(ts.isVariableStatement)
        .flatMap(s => s.declarationList.declarations)
        .find(d => d.name.getText(source) === name)?.initializer
    : source.statements[0]?.expression;
  if (!object || !ts.isObjectLiteralExpression(object)) {
    throw new Error(`Expected an object literal in ${file}`);
  }
  const result = new Set();
  for (const property of object.properties) {
    const slug = property.name?.text;
    if (!slug) throw new Error(`Expected a literal slug in ${file}`);
    if (result.has(slug)) errors.push(`${slug}: duplicate key in ${file}`);
    result.add(slug);
  }
  return result;
}

const templates = keys("scripts/citation-templates.json");
const copy = keys("tests/article-copy.test.ts", "expected");
const sources = keys("src/lib/sources.ts", "SOURCES");
const pages = new Set();
const images = new Set();
for (const dir of readdirSync("src/app/learn", { withFileTypes: true })) {
  if (!dir.isDirectory()) continue;
  for (const file of readdirSync(`src/app/learn/${dir.name}`, { withFileTypes: true })) {
    if (!file.isFile()) continue;
    if (file.name === "page.tsx") pages.add(dir.name);
    if (/^opengraph-image\.(tsx?|js|png|jpg|jpeg|gif)$/.test(file.name)) images.add(dir.name);
  }
}

for (const [label, entries] of [
  ["page.tsx", pages],
  ["Open Graph image (opengraph-image.tsx)", images],
  ["source list", sources],
  ["copy lock", copy],
  ["citation template", templates],
]) {
  for (const slug of slugs) {
    if (!entries.has(slug)) errors.push(`${slug}: missing ${label}`);
  }
  for (const slug of entries) {
    if (entries === templates && existsSync(`src/app/tools/${slug}/page.tsx`)) continue;
    if (!slugs.has(slug)) errors.push(`${slug}: orphan ${label}`);
  }
}
for (const slug of sources) {
  if (!Array.isArray(SOURCES[slug]) || !SOURCES[slug].length) errors.push(`${slug}: empty source list`);
}

for (const error of errors) console.error(error);
console.log(`Checked ${slugs.size} articles, ${errors.length} publishing error${errors.length === 1 ? "" : "s"}.`);
if (errors.length) process.exitCode = 1;
