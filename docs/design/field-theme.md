# Human Signal

[Shared tokens](../../brand/tokens.css) define steel. The [surface rules](../../src/app/surfaces.css)
apply the reading palette inside main. The footer checkbox switches light and dark
reading locally. Header, footer and instruments stay steel in both settings.

| Role | Steel | Light reading | Dark reading |
| --- | --- | --- | --- |
| Background | #090a0c | #f3f1ec | #18191b |
| Body | #b9c1cb | #3a3f45 | #dfdcd6 |
| Quiet text | #a3adb8 | #444b53 | #bdbab6 |
| Copper | #d98a52 | #894212 | #e8a06a |
| Keyboard focus | #5cc8e0 | #2e7d8c | #5cc8e0 |

Use PaperSurface and SteelPanel to establish the context. Corners are 3px on
paper and 2px on steel, including support links and evidence badges. Preserve
the grade marks and keep the light clinician letterhead independent of screen
preferences.

On light paper use #b4611f for copper marks and #6b737c for controls. The
deeper text inks above keep small text legible on the #eae7e0 panel. Reserve
#b3331f for safety. Green and amber belong to evidence badges.

Use self-hosted Archivo for uppercase headings and card titles. The display
tokens set weight 780, width 78%, tracking -0.015em and H1 leading 0.92.
Keep heading text in its written case in source. Use Newsreader for prose and
decks, IBM Plex Sans for UI and IBM Plex Mono for labels and measurements.
The historical HTML guides in brand/ describe earlier versions.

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
