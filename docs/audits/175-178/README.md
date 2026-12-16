# Skin Over Steel · Editorial sprint 175–178

The starting revision was `f386232`. All changes are local. The [evidence notes](evidence.md) distinguish reviewed sources from unresolved links. No clinician is credited and no review dates were advanced.

| Work | Result |
|---|---|
| 175 · Evidence | Corrected the duration and populations in the retatrutide comparison. Rewrote the fertility and blood count guidance. Qualified ED testing, treatment response and cost claims. |
| 176 · Openings | Revised the introductory text beneath all 50 headlines, with direct answers and specific limits. The urgent notices still precede the headlines. |
| 177 · Calculator handoffs | Free testosterone examples, including edits, cannot replace personal labs. The user can explicitly save a labeled cost example. The label follows the result through the packet, generated questions, print and export. Existing unlabeled records are unchanged. |
| 178 · Mobile | Shortened the breadcrumb on phones, raised smaller prose sizes, and separated the featured article’s author and review date rows. |

## Verification

- Production build, JSX whitespace check and ESLint passed. The local build did not include Near Me point-of-interest data.
- 45 Node tests and 107 Vitest tests passed. 61 targeted Chromium checks passed, including two visual checks rerun after inspecting and refreshing the phone and desktop takeaway images.
- At 320 × 640 CSS pixels, every article displayed its introductory text or urgent notice in full without scrolling. The featured byline and dates occupied separate rows at 320, 390 and 1280 pixels. See [the regression tests](../../../e2e/mobile-reading.spec.ts).
- The [offline audit](../../../scripts/audit-library.mjs) checked 71 routes. All 50 articles had contextual incoming links. All 275 structured citation placements matched visible links. There were no broken sampled fragments or mismatched social URLs. The prep packet remains outside the sitemap.

The source retry recovered two of 41 previously inconclusive URLs. The other 39 requests could not verify the original text. The table in the evidence notes identifies replacements, removed references and claims that still warrant review. This sprint does not establish changes in traffic, treatment outcomes or conversion.
