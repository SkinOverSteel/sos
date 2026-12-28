import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import ts from "typescript";

// Wording retired in favor of the canonical terms in CLAUDE.md ("Voice").
const BANNED: [RegExp, string][] = [
  [/evidence label/i, "evidence grade"],
  [/High Risk/, "High risk"],
  [/Editorial Desk/, "editorial desk"],
  [/bioavailable testosterone calculator/i, "Free testosterone calculator"],
  [/saves and sends nothing/i, "say what is saved, and when"],
  [/the smart move/i, "name the action"],
  [/the strong move/i, "name the action"],
  [/the honest part/i, "start with the fact"],
  [/the honest version/i, "start with the fact"],
  [/\bvig\b/i, "consultation fee, membership fee or markup"],
];

// Quotations only: the file and the exact quoted words, with a comment naming who said it.
const QUOTED: { file: string; text: string }[] = [];

// Attributes and keys whose strings are markup, not reading text.
const MARKUP = new Set(["className", "style", "href", "id", "slug", "src", "key", "rel", "target", "url"]);

const filesIn = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
  entry.isDirectory() ? filesIn(join(dir, entry.name)) : /\.tsx?$/.test(entry.name) ? [join(dir, entry.name)] : []);

const ENTITIES: Record<string, string> = { apos: "'", quot: '"', nbsp: " ", rsquo: "’", ldquo: "“", rdquo: "”", amp: "&" };

/** Strings a reader can see. Text split across inline elements is joined, so a phrase can't hide behind a tag. */
function visibleText(code: string): string[] {
  const source = ts.createSourceFile("a.tsx", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const out: string[] = [];
  const words = (node: ts.Node): string => {
    if (ts.isJsxText(node)) return node.text.replace(/&([a-z]+);/g, (_, name) => ENTITIES[name] ?? " ");
    if (ts.isJsxExpression(node)) return node.expression && ts.isStringLiteralLike(node.expression) ? node.expression.text : " ";
    return ts.isJsxElement(node) || ts.isJsxFragment(node) ? node.children.map(words).join("") : " ";
  };
  const walk = (node: ts.Node) => {
    if (ts.isImportDeclaration(node)) return;
    if ((ts.isJsxAttribute(node) || ts.isPropertyAssignment(node)) && MARKUP.has(node.name.getText(source))) return;
    if (ts.isJsxElement(node) || ts.isJsxFragment(node)) out.push(words(node));
    if (ts.isStringLiteralLike(node)) out.push(node.text);
    if (ts.isTemplateExpression(node)) out.push([node.head.text, ...node.templateSpans.map(span => span.literal.text)].join(" "));
    ts.forEachChild(node, walk);
  };
  walk(source);
  return out.map(text => text.replace(/\s+/g, " ").trim()).filter(Boolean);
}

function retiredTerms(file: string, code: string): string[] {
  const allowed = QUOTED.filter(quote => quote.file === file);
  return visibleText(code).flatMap(text => {
    const rest = allowed.reduce((left, quote) => left.replaceAll(quote.text, ""), text);
    return BANNED.filter(([pattern]) => pattern.test(rest))
      .map(([pattern, use]) => `${file}: "${rest.match(pattern)![0]}" (use: ${use})`);
  });
}

test("the check finds retired wording in text, split text, strings and templates", () => {
  assert.equal(retiredTerms("a.tsx", "const a = <p>This is the smart move.</p>;").length, 1);
  assert.ok(retiredTerms("a.tsx", "const a = <p>The honest <em>part</em></p>;").length);
  assert.ok(retiredTerms("a.tsx", "const a = <p>The honest{\" \"}\n  version</p>;").length);
  assert.ok(retiredTerms("a.tsx", "const a = { note: \"Graded High Risk\" };").length);
  assert.ok(retiredTerms("a.tsx", "const a = `The vig on ${b}`;").length);
  assert.deepEqual(retiredTerms("a.tsx", "// the smart move\nconst a = <p className=\"vig\">High risk, an honest vigil</p>;"), []);
});

test("visible copy uses the canonical terms", () => {
  const found = filesIn("src").flatMap(file => retiredTerms(file, readFileSync(file, "utf8")));
  assert.deepEqual([...new Set(found)], []);
});
