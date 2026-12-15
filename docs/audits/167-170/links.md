# 169 · Internal links

All 50 catalog articles are linked from the library. Across them, 196 distinct source-to-target pairs occur in article content and 150 in “Continue reading.” Nine articles have no contextual article inlinks. Automatic recommendations reach only 26 articles and leave seven without either kind of article inlink. The library index still makes those seven discoverable.

## Seven links to add first

Each row proposes one link inside existing relevant prose. Recheck the target’s grade and safety language before promoting it. The target names are slugs under `/learn/`.

| Add a link from | Suggested anchor | Destination |
|---|---|---|
| death-grip | Other reasons orgasm takes longer | delayed-ejaculation |
| pde5-long-term | Compare the benefit with the side effects | is-it-helping |
| enhancement | What the enhancement forums left out | pegym-decade |
| trt-fertility | What the mesterolone fertility trials found | proviron-underground |
| low-desire-vs-ed | What the day-seven testosterone study actually showed | semen-retention |
| morning-erections | How sleep disruption affects erections | sleep-and-erections |
| apomorphine-troches | Why some older ED drugs disappeared | withdrawn-erection-drugs |

The two pages reached only by automatic article recommendations are `pelvic-floor-and-erections` and `retatrutide`. Link the former from the post-surgery rehabilitation discussion. Mention the latter only in a relevant investigational-drug comparison, such as the metabolic evidence discussion in ATX-304.

## Why recommendations repeat

[RelatedArticles](../../../src/components/RelatedArticles.tsx) filters by section, then fills remaining slots in catalog order. A one-article section receives three unrelated defaults. Thirteen articles share the identical set of ATX-304, retatrutide and testosterone therapy. ATX-304 alone receives 22 slots and retatrutide receives 16. Together that is 25.3% of recommendation placements. These counts measure placement, not reader interest.

Use editorial choices at the article level, and render fewer cards when fewer qualify. Avoid self-links and repeated destinations. Reordering the catalog should no longer change the reader’s next step. Examples below give the intended order.

| Page | Suggested reading |
|---|---|
| Erectile function is a signal | ED workup → Urologist visit → Sleep and erections |
| ED workup | Urologist visit → How to share an accurate history → Telemedicine visit |
| PDE5 lineup | Long-term response → Generic pricing → Is it helping? |
| Testosterone therapy | Fertility → High hematocrit → Reading your labs |
| What it costs | Generic pricing → Testosterone testing costs → Telemedicine visit |
| Priapism clock or stuck ring | Present emergency action first. Remove the routine recommendation panel. |

[UtilityPanel](../../../src/components/UtilityPanel.tsx) assigns tools by section. All 50 articles show a ZIP form, 41 offer the Log, 29 the estimator, 21 the self-check, six the free testosterone calculator and three the directory. The directory description still advertises labs. The three urgent articles currently surface the estimator and Log. Override those rows by slug before changing the section defaults.

## Regression checks

- The baseline has 77 distinct source-page and fragment pairs. Every sampled target ID resolves. Retest after editing headings. This is not a live crawl of city or map pages.
- All 50 articles should remain in the hub. Each should have at least one relevant incoming article link after the changes. Test contextual links separately from cards.
- The three stand-alone guides need an explicit disposition in [170](search.md). Track their incoming links independently of the article catalog.
- The [audit script](../../../scripts/audit-library.mjs) inspects prerendered main content. It counts a repeated link once per source, destination and placement. Shared site navigation, links appearing only after interaction, and form submissions are outside article inlink counts. Query variants map to the same path. The list of destinations outside the sample is not a list of broken links.
