/**
 * The light (clinician print) palette from brand/tokens.css, as literal
 * values, because a PDF can't read CSS custom properties. These are not new
 * colours: tests/unit/clinician-pdf.test.ts parses tokens.css and fails if any
 * of them drifts from the [data-theme="light"] block.
 */
export const PDF_TOKENS = {
  "--sos-e0": "#EFF1F2",
  "--sos-e1": "#E6E9EB",
  "--sos-e2": "#FFFFFF",
  "--sos-line": "#D5D9DC",
  "--sos-text-hi": "#1B2026",
  "--sos-text-md": "#242A31",
  "--sos-text-lo": "#5C6873",
  "--sos-copper": "#B15C24",
  "--sos-grade-established": "#37704F",
  "--sos-grade-emerging": "#83600F",
  "--sos-grade-anecdote": "#5C6873",
  "--sos-emergency-hot": "#9E3220",
} as const;

export type PdfToken = keyof typeof PDF_TOKENS;
export const tok = (t: PdfToken) => PDF_TOKENS[t];
