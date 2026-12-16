# Skin Over Steel · Editorial audit

## Decision for the next release

Put emergency care instructions before the article artwork and remove universal home rescue instructions from Support. Connect common symptoms to the initial evaluation before suggesting specialized tests. Keep the existing URLs while search data is sparse.

Reviewed 15 December 2026 against [e40e75e](https://github.com/SkinOverSteel/sos/commit/e40e75edcb9c1e78bbad1b4861d9583a6a2406b9). This sprint records findings and proposed copy. It leaves the live site and review dates unchanged.

| Workstream | Finding | First change | How to verify |
|---|---|---|---|
| [167 · Safety and evidence](safety.md) | Four pages need urgent wording review, including Support. Two citation URLs returned 404 twice. | Make urgent guidance consistent and replace the dead references. | Review the four routes together with a urology clinician. Check the mobile opening, metadata, FAQ and source links. |
| [168 · Reader journeys](journeys.md) | The first-sign article leads to a self-check and costs. Its related cards skip the workup. | Give the initial evaluation a direct route. | Start on the symptom article and reach the workup in one tap with no score required. |
| [169 · Links](links.md) | Seven articles receive no article links. Two investigational drug pages occupy 38 of 150 recommendation slots. | Add seven contextual links and replace catalog-order fallback. | Recount distinct incoming links and inspect the actual recommendations. |
| [170 · Search intent](search.md) | Three guides have no incoming main-content links in the sample and are missing from the sitemap. Three social URLs are wrong. | Correct the previews. Give each guide a distinct purpose before promoting it. | Confirm rendered URLs, relevant inbound links and sitemap inclusion for retained guides. |

## What was checked

- [All 50 articles](articles.md) have a visible grade, a self-canonical URL, header access to Support and at least one cited source. The article table records a priority, representative claim or gap, search intent, source count and incoming links for each page.
- [270 citation placements across 229 distinct URLs](sources.md) were inventoried. All 270 schema links have a matching external link in page content. A matching link does not verify the claim. The evidence review is selective and non-clinical. It does not certify every claim, regimen, numeric threshold, or legal statement.
- The link audit covers 71 prerendered pages, including all articles, five tools, three guides and 13 other pages. The mobile checks used a local production build at 390 × 844 CSS pixels in Playwright Chromium. The search findings come from page content and structure. No private search, conversion or health data was available or used.
- The build lacked local Near Me location records. The audit checks access to the finder, not the completeness of its results.

## Repeat the structural checks

From the repository root, run these commands after installing project dependencies and Playwright Chromium.

```sh
npm run build
node scripts/audit-library.mjs > /tmp/sos-library.json
```

The [script](../../../scripts/audit-library.mjs) uses local HTML and blocks browser requests. It records what is present before interaction. It does not follow external links, submit forms or inspect saved health information. The source ledger reports a separate point-in-time public reference check. Use the build for the revision under review.

## Verification

All 31 targeted Chromium tests passed against the local production build across the home, prep-packet, clinical, citations and labs suites. They cover existing behavior, including the calculator handoff and packet printing. Clinical approval and search performance remain outside these tests.

## Implementation follow-up · 171–174

The findings above describe the original revision. After the first editing pass, the same 71-page build audit found the following changes.

| Measure | Before | After |
|---|---:|---:|
| Articles missing a contextual link from another article | 9 | 0 |
| ATX-304 and retatrutide recommendation placements | 38 of 150 | 2 of 143 |
| Guides absent from the sitemap | 3 | 0 |
| Social URLs differing from canonical URLs | 3 | 0 |
| Citation links matching visible article sources | 270 of 270 | 274 of 274 |

All four emergency notices fit before scrolling at widths of 320, 390 and 1280 pixels with JavaScript disabled. Routine tool panels are absent from the three urgent articles. The symptom article links directly to the initial workup, which now offers the appointment sheet and visit summary. Each guide has a contextual entry point, a worked example and a calculator preset.

This pass addressed selected evidence issues and the two confirmed broken citations. The remaining article queue and inconclusive external checks still need review. Clinical review remains outstanding. The prep packet retains its previous indexing settings and stays outside the sitemap.
