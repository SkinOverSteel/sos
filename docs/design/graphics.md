# Skin Over Steel graphics

## Inventory and design decisions

Journal maps the Field primitives to paper, graphite and desaturated teal using the tokens in `brand/tokens.css`, field-specific primitives in `brand/field.css`, graphic rules in `src/assets/brand/graphics.css`, and page layout in `src/app/globals.css`. The homepage uses inline contour and artery illustrations and a generated hex-map SVG. Nine clinical figures under `src/components/figures/` carry article-specific measurements or explanations. The Log has a separate trend chart. Keep their captions, sources, axes and units with the content they describe.

The audit found identical grade markers, separate grade definitions for social cards, text-only situation routes, and different marks in tab and launcher icons. Tool icons appeared on the homepage but were missing from tool headers. The cost estimator's embedded SVG dropped labels on narrow segments. The upgraded system uses shared role-specific symbols and a cost ledger with directly labeled percentage bars.

## Adding or changing an asset

| Surface | Source and integration |
| --- | --- |
| Brand tile | Edit `src/app/icon.svg`. The angular copper S is the identity master. The header uses this master directly. Run `node scripts/build-brand-icons.mjs` from the repo root and include the favicon, Apple and Android outputs. |
| Signal and workflow | `src/assets/brand/signals.ts` defines Morse units, four stages, situation paths, and evidence metadata. `MorseSOS` provides the decorative divider and accessible loading status. `StepHeader` pairs the stage marker with its number and verb. |
| Situations and tools | Give the route in `src/lib/routes.ts` a typed mark key. The home and Learn routers render it automatically. Add new tool paths by slug in `ToolIcon.tsx` on its existing 24-unit grid. |
| Evidence | Use `EvidenceBadge` with the editorial grade. It supplies the written label, theme ink and distinct shape. Grade changes require editorial review. Keep the explicit high-risk wording and warning shape. |
| Diagrams | Put reusable diagrams in `src/components/graphics/`. Use an explicit viewBox. Give informational SVGs a title and accessible name that explains the relationship. Hide redundant symbols from assistive technology. Use existing page tokens and keep units visible. |
| Costs and labs | Pass the calculator's existing annual line items and total into `CostShares`. Keep the dollar ledger beside it. `BindingDiagram` shows qualitative relationships and can be embedded in a lab article or calculator. |
| Share cards | Article and tool metadata wrappers call `src/lib/og.tsx`. It reuses the grade metadata and marks. Use literal swatches for ImageResponse and CSS tokens for live themes. The root, article, tool and rankings cards use the angular S and local Journal type. The Organization logo serves the approved 512 px launcher image. |

## Checking a change

Run `npm run build`, `npm run lint`, `npm test`, and `npm run test:e2e`. Check a narrow phone and a desktop layout. Confirm the header support link and first emergency warning remain immediately visible. Print a populated appointment sheet to PDF with backgrounds enabled and check the clinician summary, margins and page count. Read each evidence grade in grayscale. Keep calculator values browser-local and source their charts from the existing result.

## Journal graphics

The homepage contour is inline and reserves its aspect ratio. Use the same 24-unit rounded stroke family for stage and provider-category marks. Evidence uses optical 16-unit shapes beside written labels. The density legend describes infrastructure and uses the same neutral opacity bands as the cells. Teal and an outline identify the selected cell.

Keep clinical figure labels in HTML when reducing an SVG would make the type illegible. VesselCaliber keeps all three drawings at an identical scale. WorkupFunnel uses illustrative tier widths. Keep the figure caption and source when reusing either. Allow captions and labels to wrap in print. For small previews use the graphic with its existing accessible title or adjacent article title.

SHIM reads its ticks and band labels from the scoring function. The testosterone result uses separate percentage tracks with a common length. Qualitative worksheets remain text-led. Share fonts live under `src/assets/brand/share-fonts` with their OFL licenses and are loaded only when generating images.
