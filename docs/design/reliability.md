# Release checks

## Before deployment

After `npm run build`, CI runs `npm run seo:check -- --strict` and
`node scripts/check-discovery.mjs`. Both work offline. The first checks
titles and descriptions on indexable pages in the build. The second
checks every search destination for duplicates, a sitemap entry, a
matching canonical URL and any linked section ID. These checks do not
measure indexing or traffic.

## After deployment

After a successful GitHub deployment to the Production environment,
`.github/workflows/reliability.yml` checks the commit reported by
`https://skinoversteel.com/api/health` and runs a phone journey through medication search, calculator results,
the Log, cost comparison, a guide and the support page. It also checks
that a guide question starts unchecked and appears on the appointment
sheet once selected.
It uses a fresh browser with synthetic values, blocks third-party requests,
analytics and non-GET requests, and discards the context on exit. Check
the **Production checks** run in GitHub Actions. A failure flags a release
for investigation. It does not roll it back.

For the same journey locally, run a production build, start Next on port
3112 and run `LOCAL_SMOKE=1 node scripts/check-release.mjs` with the
Playwright Chromium browser installed. A manual workflow run checks the
production site without pinning an expected SHA and runs the link audit.

## Link maintenance

On Tuesday at 10:23 UTC the workflow checks unique article citations, lab
guide sources and canonical URLs of providers passing both publishing gates.
Run `node --experimental-strip-types scripts/check-links.mjs --list` for
an offline count or omit `--list` for network checks. A HEAD failure is
rechecked with GET except for rate limits. After a 429, the audit marks
remaining links on that origin unverified and skips new probes there
until the next run. A confirmed 404 or 410 fails
the job. Review "Unverified" lines for access blocks, throttling, timeouts
or server errors. If everything is unverified the run fails. Validate a
replacement against the cited claim before changing a source.

## Field performance

In Vercel Web Analytics, inspect the `web_vital` event by metric and
grade. Compare the share of good results for each metric over 28 days
when enough visits have accumulated. The landing paths are /, /learn and
/tools. Counts are best effort and reflect supported browsers and events
that reach Analytics. No individual reading, element, search term or
input is included. These buckets do not provide exact percentiles.

| Metric | Good | Needs improvement | Poor |
|---|---|---|---|
| LCP | ≤ 2.5 s | > 2.5–4 s | > 4 s |
| INP | ≤ 200 ms | > 200–500 ms | > 500 ms |
| CLS | ≤ 0.10 | > 0.10–0.25 | > 0.25 |
