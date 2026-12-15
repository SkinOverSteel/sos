#!/usr/bin/env node
/**
 * Prove the three sos/* guardrail rules fire on eslint-fixtures/broken.tsx.
 * Exit 0 only when all three rule ids appear in the report.
 */
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fixture = path.join(root, "eslint-fixtures/broken.tsx");

const r = spawnSync(
  process.execPath,
  [
    path.join(root, "node_modules/eslint/bin/eslint.js"),
    "--no-ignore",
    "-f",
    "json",
    fixture,
  ],
  { cwd: root, encoding: "utf8", maxBuffer: 10 * 1024 * 1024 }
);

let report;
try {
  report = JSON.parse(r.stdout || "[]");
} catch {
  console.error("eslint did not return JSON:\n", r.stdout, r.stderr);
  process.exit(1);
}

const messages = report.flatMap((f) => f.messages ?? []);
const ids = new Set(messages.map((m) => m.ruleId).filter(Boolean));
const needed = [
  "sos/no-spacing-inline-style",
  "sos/no-raw-img",
  "sos/require-field-for-input",
];
const missing = needed.filter((id) => !ids.has(id));

if (missing.length) {
  console.error("Guardrail fixture missing expected rule hits:", missing);
  console.error(
    "Seen:",
    [...ids].sort(),
    "\nMessages:",
    messages.map((m) => `${m.ruleId}: ${m.message}`)
  );
  process.exit(1);
}

console.log("✓ eslint guardrails fire on eslint-fixtures/broken.tsx:");
for (const id of needed) {
  const n = messages.filter((m) => m.ruleId === id).length;
  console.log(`  ${id} × ${n}`);
}
