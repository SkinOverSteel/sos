# 170 · Search intent and discovery

**Keep the current URLs.** The clearest opportunity is to help someone with a specific question find a worked example. Search Console volume is limited and no export was used. The questions below are editorial hypotheses. They do not establish search demand, ranking competition or lost clicks.

## Assign one job to each destination

The [article queue](articles.md) assigns a question to each of the 50 articles. These are the boundaries most likely to confuse readers. Bare article names below are slugs under `/learn/`.

| Reader question | Primary destination | Next step or boundary |
|---|---|---|
| My erections changed. What should I do first? | erectile-function-signal | Link directly to ed-workup for the initial evaluation. Offer the SHIM self-check as an optional way to describe symptoms. |
| What will happen at the visit? | urologist-visit | The appointment sheet gathers questions. The prep packet prints the visitor's saved summary. Keep both actions clearly labeled. |
| Which tests should I discuss? | /labs | Keep checklists here. Use read-your-labs for interpreting a report, the assay grader for methods and the free testosterone calculator for estimates. Send comparison shopping to [Hormone Panel](https://hormonepanel.com/compare). |
| How do the ED pills differ? | pde5-lineup | Keep long-term expectations in pde5-long-term and generic value in generic-pde5-value. |
| What will I pay overall? | what-it-costs | Separate testing, appointments, medication and refills. Link to testosterone-test-cost for the test alone and /tools/treatment-cost for a personal estimate. |
| Do I need emergency care now? | /support | Give the immediate action on every urgent landing page. The clock explains prolonged erections, penile-injections covers prescribed treatment and stuck-cock-ring covers entrapment. Never require another click for urgent advice. |

## Decide what to do with the three guides

All three routes under `/guides/labs-and-cost/` have self-canonicals and no observed noindex directive. None appears in the sitemap or has an inbound main-area link from another page in the 71-page sample. This does not establish whether Google indexed them. Their calculator links give readers a way out. They also need a way in.

| Priority and guide | Proposed title | Where to link it and what the example should demonstrate |
|---|---|---|
| 1 · normal-total-t-low-free-t | Why can free testosterone be low when total T is normal? | Link from read-your-labs and the free testosterone calculator. Explain how SHBG changes a calculated estimate. State the units, albumin assumption and limits of one result. |
| 2 · ed-medication-pricing | How to compare an ED prescription with a subscription | Link from generic-pde5-value and the cost estimator. Use the same quantity and time period for both quotes. Separate price per tablet from cost per fill and recurring fees. Mark examples as illustrative. The FDA Orange Book does not substantiate cash prices. |
| 3 · core-lab-panel-context | How to read a sample testosterone lab report | Link from /labs and read-your-labs once there is a distinct worked example. Show one report and the questions it raises. Avoid implying that everyone needs the full panel. |

Add direct references beside consequential claims before promoting the guides. For each retained public guide, include its canonical URL in `src/app/sitemap.ts`, confirm a relevant inbound link and verify that its example opens the intended calculator preset. Revisit consolidation only if the example adds no distinct value and there is evidence that readers would be better served on one page.

## Metadata fixes

The 71 titles are unique. All 50 article URLs are self-canonical and listed in the sitemap. The following changes can be checked in rendered HTML without waiting for traffic.

- In `src/app/prep-packet/page.tsx`, the Open Graph URL repeats the site origin. Use the existing canonical URL once. The packet is absent from the sitemap. Decide explicitly whether the empty tool should be searchable. If excluded, set noindex. Omission alone cannot enforce that choice. Keep saved values out of URLs and metadata either way.
- Give `/disclosure` and `/authors/editorial-desk` their own Open Graph URLs and descriptions. Both inherit the homepage social URL and description. Suggested descriptions are “See how Skin Over Steel is funded and how financial relationships are disclosed.” and “Meet the Skin Over Steel editorial desk and see how articles are written, sourced and updated.” Keep attribution at the organization level.
- Test a more specific title for what-it-costs, “What ED and testosterone treatment cost, from tests to refills”. Check that the visible heading and social title promise the same scope.

## Measurement when there is enough data

Record release dates. Verify the changed URLs in the generated sitemap and inspect the canonical, robots directive, description and social URL for each. Re-run the [link audit](links.md). These are the immediate acceptance checks.

Later, compare equivalent complete periods by page and question group. The default report in `scripts/gsc-report.mjs` groups by query alone. Request query and page together to see which URLs appear for a given question. Compare impressions and clicks first, then examine CTR alongside position and device. Treat sparse or omitted rows as inconclusive. Two pages showing for a query can serve different purposes. Avoid publishing raw health queries or drawing conclusions from individual clicks.
