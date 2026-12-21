# Human Signal

[Shared tokens](../../brand/tokens.css) define steel. The [surface rules](../../src/app/surfaces.css)
apply the reading palette inside main. The footer checkbox switches light and dark
reading locally. Header, footer and instruments stay steel in both settings.

| Role | Steel | Light reading | Dark reading |
| --- | --- | --- | --- |
| Background | #090a0c | #faf5ee | #18191b |
| Body | #b9c1cb | #41443d | #dfdcd6 |
| Quiet text | #8e98a4 | #5c5044 | #bdbab6 |
| Copper | #d98a52 | #904018 | #e8a06a |
| Focus and data | #5cc8e0 | #006682 | #5cc8e0 |

Use PaperSurface and SteelPanel to establish the context. Use 3px corners on
paper and 2px on steel. Reserve pills for the support action and evidence
labels. Each label pairs its name with a distinct mark and definition.
Keep the light clinician letterhead independent of screen preferences.

Use Newsreader for the article title and body, IBM Plex Sans for UI and
section headings, and IBM Plex Mono with tabular numbers for measurements.
Article titles retain their written case. The historical HTML guides in
brand/ describe earlier versions.

## Rebuild and verify

Run these from the project root after installing dependencies.

```sh
node scripts/brand-icons.mjs
npx tsx scripts/brand-vectors.tsx
npm test
npm run build
npx playwright test e2e/theme.spec.ts e2e/instrument.spec.ts e2e/a11y.spec.ts
```

Compare the home page, a guide, an article, a calculator result and a
letterhead at phone and desktop widths. The browser tests cover keyboard
navigation, grade shapes, print behavior and color contrast.
