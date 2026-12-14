# Human Signal

The app sets `data-theme="field"` in [the root layout](../../src/app/layout.tsx).
[The screen palette](../../brand/tokens.css) supplies the shared colors.
[Instrument styles](../../src/app/instrument.css) apply them to navigation,
article text, controls and data. The earlier HTML guides in `brand/` are historical.

## Color roles

| Use | CSS property | Screen color |
| --- | --- | --- |
| Page | `--bg-canvas` | #161616 |
| Panel | `--bg-panel` | #201F1E |
| Raised surface | `--bg-panel-elevated` | #2A2826 |
| Heading and long-form text | `--ink-primary` | #F2E9DE |
| Supporting copy | `--journal-body` | #D1C9C1 |
| Metadata | `--ink-secondary` | #B4ABA2 |
| Decorative wave, static Morse, editorial emphasis | `--sos-skin` | #E7A37A |
| Links, controls, focus, loading, data | `--sos-signal` | #5CC8E0 |
| Hairline and control borders | `--border-subtle`, `--journal-control` | #383532, #857A71 |

The legacy `--sos-copper` property still supplies cyan to many controls.
Use the role-specific properties above for new work. The on-screen emblem
scopes its wedges to skin copper. The standalone wordmark retains a cyan
fallback. Share images use [literal server-side colors](../../src/assets/brand/share-palette.ts).

## Type and layout

Use Newsreader for sentence-case titles and article prose. Italicize the
phrase that deserves emphasis. Use IBM Plex Sans for summaries, buttons
and forms. Use monospace for short instrument labels and tabular figures
for numbers. Keep a 4px spacing rhythm, 1px rules and 2–3px corners.

The [decorative wave](../../src/components/graphics/MaterialSection.tsx)
appears on the home page and the featured signal article. It carries no
clinical values and stays hidden from assistive technology. Keep the prose
column narrow below it. At phone widths, stack the illustration below the
copy and keep the support link visible.

## Evidence and print

Keep each grade readable as a word and a shape. Use the [shared badge](../../src/components/EvidenceBadge.tsx)
for all four grades. The clinician letterhead has its own light palette.
In particular, High risk uses #FF4A3D on the dark page and #9E3220 on
the light letterhead. Test print separately from the screen preview.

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
