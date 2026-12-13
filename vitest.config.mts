import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Unit tests for The Log's repositories and the Save to Vault flow.
// tests/*.test.{ts,mjs} are node:test suites (run by `npm test` before this);
// Vitest only picks up tests/unit/.
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    environment: "node",
    // PGlite boots a WASM Postgres per test file; give it room on cold CI.
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
