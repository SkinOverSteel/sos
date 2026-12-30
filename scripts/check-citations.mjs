// Check numbered references in Learn and Tools prose without a build or browser.
// Run with npm run citations:check.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// build-citations.mjs writes a JSON object after the TypeScript declaration.
const sourceFile = readFileSync("src/lib/sources.ts", "utf8");
const sources = JSON.parse(sourceFile.match(/export const SOURCES\b[^=]*=\s*({[\s\S]*})\s*;/)[1]);
// Keep the list under review so deleting the final marker cannot silently
// exempt an article. Update it when a template gains numbered citations.
const templates = JSON.parse(readFileSync("scripts/citation-templates.json", "utf8"));
const marker = /\[(\d+(?:\s*[,–—-]\s*\d+)*)\]/g;

// Only read JSX text children. Skip JS strings and comments, and balance braces
// in tags so even a multiline prop containing an arrow or ">" stays out.
function* bodyText(page) {
  const token = /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|\/\*[\s\S]*?\*\/|<\/?(?=[A-Za-z>])|\/?>|[{}]/g;
  const stack = ["js"];
  while (token.lastIndex < page.length) {
    const context = stack.at(-1);
    if (context === "text") {
      const start = token.lastIndex;
      const end = page.slice(start).search(/[<{]/);
      if (end < 0) break;
      yield page.slice(start, start + end);
      token.lastIndex += end;
    }

    const match = token.exec(page);
    if (!match) break;
    const [part] = match;
    if (part === "{") {
      // A child expression can itself render JSX. A prop is never body prose.
      stack.push(context === "tag" || context === "prop" ? "prop" : "js");
    } else if (part === "}") {
      stack.pop();
    } else if (context !== "prop") {
      if (part === "<") stack.push("tag");
      if (part === "</") stack[stack.length - 1] = "close";
      if (context === "close" && part === ">") stack.pop();
      if (context === "tag" && part === "/>") stack.pop();
      if (context === "tag" && part === ">") stack[stack.length - 1] = "text";
    }
  }
}

function markersIn(page) {
  const ids = new Set();
  for (const text of bodyText(page)) {
    for (const [, group] of text.matchAll(marker)) {
      for (const item of group.split(",")) {
        const [first, last = first] = item.split(/[–—-]/).map(Number);
        for (let id = first; id < last && Number.isSafeInteger(id); id++) ids.add(id);
        ids.add(last);
      }
    }
  }
  return ids;
}

function check(ids, list) {
  if (!list) {
    const refs = [...ids].map(id => `[${id}]`).join(", ");
    return ids.size ? [`NO SOURCE LIST for ${refs}`] : [];
  }

  const defects = [];
  for (const id of [...ids].sort((a, b) => a - b)) {
    if (id < 1 || id > list.length) defects.push(`MISSING SOURCE [${id}]`);
  }
  const seen = new Map();
  list.forEach(({ title, url }, index) => {
    const key = new URL(url).href.replace(/\/$/, "");
    if (seen.has(key)) defects.push(`DUPLICATE SOURCE [${index + 1}] repeats [${seen.get(key)}]`);
    seen.set(key, index + 1);
    if (!ids.has(index + 1)) defects.push(`ORPHAN SOURCE [${index + 1}] ${title}`);
  });
  return defects;
}

let pages = 0;
let exempt = 0;
let total = 0;
for (const section of ["learn", "tools"]) {
  const dir = join("src/app", section);
  for (const slug of readdirSync(dir).sort()) {
    const file = join(dir, slug, "page.tsx");
    if (!existsSync(file)) continue;
    pages++;
    const ids = markersIn(readFileSync(file, "utf8"));
    const numbered = templates[slug] === "NUMBERED";
    if (!ids.size && !numbered) {
      console.log(`${file}  UNNUMBERED (exempt)`);
      exempt++;
      continue;
    }

    const list = Object.hasOwn(sources, slug) ? sources[slug] : undefined;
    const defects = check(ids, list);
    if (numbered !== (ids.size > 0)) {
      defects.push("TEMPLATE MISMATCH with scripts/citation-templates.json");
    }
    if (!defects.length) continue;
    console.log(file);
    for (const defect of defects) console.log(`  ${defect}`);
    total += defects.length;
  }
}

console.log(`Checked ${pages} pages (${pages - exempt} numbered, ${exempt} exempt), ${total} citation defect${total === 1 ? "" : "s"}.`);
if (total) process.exitCode = 1;
