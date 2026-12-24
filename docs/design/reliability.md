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
`.github/workflows/reliability.yml` runs the same check twice. **smoke**
uses Vercel's production address, `https://skinoversteelcom.vercel.app`, and
must pass. **public domain** uses `https://skinoversteel.com`, through
Cloudflare (see "When the public check returns HTTP 403"). Each checks the
commit reported by `/api/health` and runs a phone journey through medication
search, calculator results, the Log, cost comparison, a guide and the
support page. It also checks that a guide question starts unchecked and
appears on the appointment sheet once selected. It uses a fresh browser with
synthetic values, blocks third-party requests, analytics and non-GET
requests, and discards the context on exit. Check the **Production checks**
run in GitHub Actions. A failure flags a release for investigation. It does
not roll it back.

For the same journey locally, run a production build, start Next on port
3112 and run `LOCAL_SMOKE=1 node scripts/check-release.mjs` with the
Playwright Chromium browser installed. A manual workflow run uses the
scripts from the branch it was started on, checks the production site
without pinning an expected SHA and runs the link audit. The public health
response still needs a seven-character commit ID. Redirects from the health
endpoint or checked pages fail the release journey.

## Link maintenance

On Tuesday at 10:23 UTC the workflow checks unique article citations, lab
guide sources and canonical URLs of providers passing both publishing gates.
Run `node --experimental-strip-types scripts/check-links.mjs --list` for
an offline count or omit `--list` for network checks. Only HTTP 200 confirms direct reachability. Other HEAD statuses are
rechecked with GET except for rate limits. HTTP 203 can be a cookie
challenge and remains unverified, as does an empty HTTP 204 response. After a 429, the audit marks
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

## When the public check returns HTTP 403

CI runs the same phone journey locally on the built application before the
full browser suite. Cloudflare challenges GitHub's shared runners, so on
those the **public domain** job reports a challenge as a warning, "Public
domain not verified", and passes. That says nothing about DNS, Cloudflare or
the domain settings: check the site by hand if you changed them. Any other
result, including a 403 without a challenge, a 5xx or the wrong commit,
still fails. With `PRODUCTION_CHECK_RUNNER` set, a challenge fails too.
Compare the monitor time and any request IDs with the edge access logs. A
403 alone does not identify the denying service.

Run `EXPECTED_SHA=$(git rev-parse HEAD) node scripts/check-release.mjs`
from an approved network with Chromium installed and the deployed commit
checked out. For repeat checks set the repository Actions variable
`PRODUCTION_CHECK_RUNNER` to a dedicated GitHub runner label with
approved outbound access and the Ubuntu Playwright prerequisites.
Leave it unset for ubuntu-latest. Restrict that runner to trusted jobs.
Do not allow the entire GitHub address range or disable access controls.
A successful check requires the public site, matching commit and full
journey. Confirm with the next successful production deployment.

Run `node scripts/mobile-baseline.mjs` for three fresh mobile browser
samples of health and four public pages. Compare medians on the same
network. Times are milliseconds. shiftSum is cumulative movement during
the sample window, not a field CLS percentile. Failures remain in the
JSON. Run `node scripts/check-coverage.mjs` against a local data export
or set NEXT_PUBLIC_NEARME_DATA_BASE to the published data root.

The scheduled audit also compares each public state file with the national
counts and every published city route. A missing file, wrong state, invalid
coordinates or a count mismatch fails the check. Local checks use
`public/data/nearme/pois` when the data URL is unset. A pass establishes
internal consistency only. It cannot establish current licensing, practice
availability or price. Provider link dates record successful URL checks.
