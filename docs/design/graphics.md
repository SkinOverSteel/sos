# Skin Over Steel graphics

## Inventory and design decisions

The editorial palette pairs warm paper and copper with a dark instrument surface. The shared colors live in `brand/tokens.css`. Social cards use literal equivalents in `src/assets/brand/share-palette.ts`. Reserve cyan for signals and data.

The tab glyph is a square O with one transparent Morse dash, drawn so 16px is a hard silhouette. Use the full SOS wordmark in the masthead. Portraits and engravings are decorative. Keep explanatory diagrams with their captions, units and sources.

## Adding or changing an asset

| Surface | Source and integration |
| --- | --- |
| Brand tile | Edit the adaptive 32-unit `src/app/icon.svg` and the 512-unit `public/icon-maskable.svg`. Keep the pixel-fitted 16, 48 and 180 paths in `scripts/brand-icons.mjs` aligned. Run `node scripts/brand-icons.mjs` and `node --test tests/brand-assets.test.mjs`. |
| Wordmark | The header and vector export share the emblem in `src/components/Wordmark.tsx`. Run `npx tsx scripts/brand-vectors.tsx` after changing the paths. Use the fixed-ink exports in `public/brand/wordmark-{dark,paper}.svg` for artwork outside the site. |
| Share covers | The article and its card share the subject mapping in `src/assets/brand/editorial.ts`. The card uses a static 500-weight instance of the local Newsreader font under the license in `src/app/_fonts/newsreader-LICENSE.txt`. |
| Signal and workflow | `src/assets/brand/signals.ts` defines Morse units, four stages, situation paths, and evidence metadata. `MorseSOS` provides the decorative divider and accessible loading status. `StepHeader` pairs the stage marker with its number and verb. |
| Situations and tools | Give the route in `src/lib/routes.ts` a typed mark key. The home and Learn routers render it automatically. Add new tool paths by slug in `ToolIcon.tsx` on its existing 24-unit grid. |
| Evidence | Use `EvidenceBadge` with the editorial grade. It supplies the written label, theme ink and distinct shape. Grade changes require editorial review. Keep the explicit high-risk wording and warning shape. |
| Diagrams | Put reusable diagrams in `src/components/graphics/`. Use an explicit viewBox. Give informational SVGs a title and accessible name that explains the relationship. Hide redundant symbols from assistive technology. Use existing page tokens and keep units visible. |
| Costs and labs | Pass the calculator's existing annual line items and total into `CostShares`. Keep the dollar ledger beside it. `BindingDiagram` shows qualitative relationships and can be embedded in a lab article or calculator. |
| Share cards | Article and tool metadata wrappers call `src/lib/og.tsx`. It reuses the grade metadata and marks. Use literal swatches for ImageResponse and CSS tokens for live themes. The root and article cards use Newsreader and editorial artwork. Tool and ranking cards use the instrument grid or data bars. The Organization logo serves the approved 512 px launcher image. |

## Checking a change

Run `npm run build`, `npm run lint`, `npm test`, and `npm run test:e2e`. Check a narrow phone and a desktop layout. Confirm the header support link and first emergency warning remain immediately visible. Print a populated appointment sheet to PDF with backgrounds enabled and check the clinician summary, margins and page count. Read each evidence grade in grayscale. Keep calculator values browser-local and source their charts from the existing result.

## Journal graphics

The homepage portrait reserves a square on desktop. Use the same 24-unit rounded stroke family for stage and provider-category marks. Evidence uses optical 16-unit shapes beside written labels. The density legend describes infrastructure and uses the same neutral opacity bands as the cells. Teal and an outline identify the selected cell.

Keep clinical figure labels in HTML when reducing an SVG would make the type illegible. VesselCaliber keeps all three drawings at an identical scale. WorkupFunnel uses illustrative tier widths. Keep the figure caption and source when reusing either. Allow captions and labels to wrap in print. For small previews use the graphic with its existing accessible title or adjacent article title.

SHIM reads its ticks and band labels from the scoring function. The testosterone result uses separate percentage tracks with a common length. Qualitative worksheets remain text-led. Share fonts live under `src/assets/brand/share-fonts` with their OFL licenses and are loaded only when generating images.
