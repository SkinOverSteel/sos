import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import sos from "./eslint/sos-plugin.mjs";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Playwright output (see playwright.config.ts)
    "playwright-report/**",
    "test-results/**",
    // Deliberate violations — linted only by `npm run lint:guardrails` (--no-ignore).
    "eslint-fixtures/**",
  ]),

  // Phase 4 guardrails on the deliberate fixture (error).
  {
    files: ["eslint-fixtures/**/*.{js,jsx,ts,tsx}"],
    plugins: { sos },
    rules: {
      "sos/no-spacing-inline-style": "error",
      "sos/no-raw-img": "error",
      "sos/require-field-for-input": "error",
      // Fixture is not a Next page; silence framework rules that don't apply.
      "@next/next/no-img-element": "off",
      "react/jsx-no-undef": "off",
    },
  },

  // Same rules as warn on src: existing debt is listed, not auto-fixed.
  {
    files: ["src/**/*.{js,jsx,ts,tsx}"],
    plugins: { sos },
    rules: {
      "sos/no-spacing-inline-style": "warn",
      "sos/no-raw-img": "warn",
      "sos/require-field-for-input": "warn",
    },
  },
]);

export default eslintConfig;
