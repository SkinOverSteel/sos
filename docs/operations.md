# Operations

Everything you need to run, configure and ship skinoversteel.com. The short version lives in the [README](../README.md).

## Scripts

| Command                      | Description                                                                                      |
| ---------------------------- | ------------------------------------------------------------------------------------------------ |
| `npm run dev`                | Start the dev server                                                                             |
| `npm run build`              | Production build (`postbuild` runs the JSX-whitespace check)                                     |
| `npm run start`              | Serve the production build                                                                        |
| `npm run lint`               | Run ESLint                                                                                        |
| `npm test`                   | Unit tests: the `node:test` suites in `tests/*.test.*`, then Vitest (`tests/unit/`, in-memory Postgres) |
| `npm run test:unit`          | Vitest only: The Log's repositories, Save to Vault, member isolation                              |
| `npm run test:e2e`           | Playwright browser tests against the production build (`e2e/`)                                    |
| `npm run articles:dates`     | Compare article, page (`src/lib/page-dates.ts`) and label-spotlight dates with the last wording change in git (needs full history: `git fetch --unshallow`; `-- --verbose` shows the file behind each page date) |
| `npm run seo:check`          | Check every built page's title, description, canonical, `og:url`, share image and sitemap date (`-- --strict` fails, as in CI) |
| `npm run citations:build`    | Regenerate `src/lib/sources.ts` from each `/learn` article's Sources section (`build-citations.mjs`) |
| `npm run gsc`                | Google Search Console report (`gsc-report.mjs`)                                                   |
| `npm run gsc:index`          | Request Google indexing for new/updated sitemap URLs (`gsc-request-indexing.mjs`)                 |
| `npm run data:upload`        | Push the Near Me data shards to Vercel Blob (`upload-nearme-data.mjs`)                            |
| `npm run geo:upload`         | Push the map geography outlines to Vercel Blob (`upload-geo.mjs`)                                 |
| `npm run map:preview`        | Re-render the homepage's static national map, `public/map/us-preview.svg` (`build-map-preview.mjs`); commit the result after a data refresh |
| `node scripts/build-geo.mjs` | Rebuild the static map geography in `src/data/geo/` from us-atlas (`build-geo.mjs`)               |

## Environment variables

All optional; the site builds and runs without any of them.

| Variable                       | Used by                        | Notes                                                                 |
| ------------------------------ | ------------------------------ | --------------------------------------------------------------------- |
| `NEXT_PUBLIC_NEARME_DATA_BASE` | Near Me map/lookup             | Base URL of the Blob store for data shards. Unset → local copies.     |
| `NEXT_PUBLIC_GEO_BASE`         | Map geography                  | Base URL of the Blob store for outlines. Unset → staged locally.      |
| `BLOB_READ_WRITE_TOKEN`        | `data:upload`, `geo:upload`    | Vercel Blob write token (scripts only; not needed at runtime).        |
| `DATABASE_URL`                 | Near Me submissions; the Vault | Postgres (Neon, **pooled** URL). Unset → near-me submissions are a no-op; the Vault needs it. |
| `DATABASE_URL_UNPOOLED`        | `drizzle-kit migrate`          | Neon's direct URL, for migrations only. Falls back to `DATABASE_URL`. |
| `BUTTONDOWN_API_KEY`           | `POST /api/subscribe`          | Newsletter (Buttondown). Unset → subscribe is a no-op.                |
| `VAULT_ENABLED`                | The Vault                      | Exactly `true` turns it on. Anything else: every Vault route 404s and the public site is unchanged. |
| `AUTH_SECRET`                  | Auth.js (Vault sign-in)        | `npx auth secret`. Rotating it signs every member out.                |
| `RESEND_API_KEY`               | Vault magic-link email         | Resend API key. Falls back to the older `AUTH_RESEND_KEY`.            |
| `EMAIL_FROM`                   | Vault magic-link email         | Sender on a Resend-verified domain. Falls back to `VAULT_EMAIL_FROM`. |
| `VAULT_BILLING_ENABLED`        | Vault billing                  | Exactly `true` turns on Stripe. Off: the Vault is free and joiners become founding members. |
| `STRIPE_*`                     | Vault billing                  | Read only when billing is on. See "Turning billing on" below.        |
| `DISCOURSE_*`                  | Forum SSO stub                 | Not wired to a forum yet.                                             |

`NEXT_PUBLIC_*` values are inlined at build time, so changing them requires a
redeploy. See the Near Me section below for the Blob setup flow.

## API routes

| Route                   | Purpose                                                               |
| ----------------------- | --------------------------------------------------------------------- |
| `GET  /api/health`      | Liveness endpoint for uptime monitors (dynamic, never cached).        |
| `POST /api/subscribe`   | Newsletter sign-up via Buttondown.                                    |
| `POST /api/near-me/submit` | Pending provider suggestions → Postgres (`etl/schema.sql`); no email field. |
| `GET/POST /api/auth/*`  | Auth.js (Vault magic-link sign-in). 404 unless `VAULT_ENABLED`.       |
| `POST /api/stripe/webhook` | Stripe → `vault.entitlements`. Signature-verified, idempotent.     |
| `GET  /api/discourse/sso` | DiscourseConnect provider stub; returns handle + opaque id only.     |
| `DELETE /api/account`   | Hard-deletes the signed-in member (header `X-Confirm-Delete: <handle>`). |

## The Vault (membership, behind `VAULT_ENABLED`)

The Log with a pseudonymous account: Auth.js v5 email magic link (Resend),
Neon Postgres + Drizzle, Stripe Checkout subscriptions. With the flag off,
`src/proxy.ts` 404s every Vault surface and the anonymous `/log` is exactly
as before.

- **Schema**: `src/db/schema.ts`, Postgres schema `vault`. Migrations are
  generated into `drizzle/` and committed: `npx drizzle-kit generate`, then
  `npx drizzle-kit migrate` against Neon's direct URL. Every member-owned row
  cascades from `vault.users`, so account deletion is a single DELETE.
- **Auth**: `src/auth.ts` + `src/lib/vault/adapter.ts` (a minimal email-only
  adapter; the stock Drizzle adapter requires name/image columns, and the
  Vault has no real-name field). Database sessions; the session exposes id +
  handle, never the email. The emailed link opens `/vault/sign-in/confirm`, whose
  button spends the token, so mail scanners can't use it up. Auth.js's own POST
  endpoints are closed: they would send mail without the throttle.
- **Errors**: `src/db/errors.ts` strips SQL and values from every failed query,
  because Drizzle's message carries both and Next logs it.
- **Access**: `proxy.ts` does an optimistic cookie check only. The real
  session + entitlement check is `requireMember()` (`src/lib/vault/viewer.ts`),
  called by every page and server action.
- **The Log's storage** (`src/lib/log-repo/`): one `LogRepository` interface,
  two implementations. `LocalLogRepo` is the free `/log`: localStorage key
  `sos.log.v1`, format and behaviour unchanged. `DbLogRepo` is the Vault:
  built from the session's user id (never the client's) and filtering every
  statement on it, child tables through `protocol_id IN (… WHERE user_id = …)`.
  Server actions in `src/app/vault/actions.ts` validate form input and call
  it. No dosing field exists anywhere: the intervention is free text.
- **Save to Vault**: the dashboard detects a browser log and offers a
  one-click save (`saveLocalToVault` in `src/lib/log-repo/save-to-vault.ts`).
  The server validates and writes it in one transaction, idempotently (a
  retry returns the protocol already made); the browser copy is deleted only
  after the write succeeds and only if no other tab changed it meanwhile.
- **Account** (`/vault/account`): change handle, sign out, export everything
  as JSON (`/vault/account/export`), hard delete confirmed by typing the handle.
- **Access**: writing needs an active entitlement (`requireMember`); reading
  your own records needs only a session (`requireViewer`), so a lapsed member
  keeps read-only access, the clinician export and PDF, JSON export, and
  delete. While billing is off, `getViewer` grants a permanent `founding`
  entitlement (`lib/vault/founding.ts`); `hasVaultAccess` honours it forever.
- **Clinician PDF**: `/vault/protocols/[id]/pdf`, rendered on the server with
  `@react-pdf/renderer` (`lib/vault/clinician-pdf.tsx`). Same content and
  grades as the HTML export. Standard PDF fonts only draw Windows-1252, so
  other characters print as "?" and the page says so.
- **Sign-in throttle**: 3 magic links per email per 15 min, 10 per IP per hour,
  in `vault.auth_throttle` (HMAC keys only, no emails or IPs stored). Over the
  limit looks identical to success. Vercel firewall rate rules can sit in front.
- **Stripe** (when on): the webhook and the Checkout return page
  (`/vault/welcome/billing`) both go through `lib/vault/stripe-sync.ts`, which
  re-reads the live subscription and never downgrades a founding member.
- **Tests**: `npm run test:unit` runs both repositories and the import flow
  against PGlite (in-memory Postgres) with the committed migrations applied,
  including a test that one member cannot read or change another's protocol.
  `npm run test:vault` walks sign-in to account deletion in a browser, flag on,
  against a disposable local Postgres (`VAULT_TEST_DATABASE_URL`). PGlite's
  driver accepts values the production driver rejects, so CI runs both.
- **Dark launch**: `seo:check` fails if any built page or payload names the Vault
  with the flag off, and `e2e/vault-off.spec.ts` checks that every route is a 404.
- **Clinician export**: `/vault/protocols/[id]/export`, the appointment-sheet
  letterhead + print rules; "Print / save as PDF" (`?print=1` opens the dialog).

### Turning the Vault on

Follow [vault-launch.md](vault-launch.md): decisions, accounts, a rehearsal on
Preview, launch, and how to turn it off again. Production needs the owner's
explicit go-ahead.

### Turning billing on (later)

Do it all in Stripe **test mode** first, on a Preview deployment.

1. **Product and prices**: one product ("The Vault"), two recurring prices
   (monthly, yearly). Copy the `price_…` ids into `STRIPE_PRICE_MONTHLY` and
   `STRIPE_PRICE_ANNUAL`. The page reads amounts from Stripe; nothing to edit.
2. **Customer portal** (Settings → Billing → Customer portal): allow cancel,
   update payment method, switch between the two prices, invoice history.
3. **Webhook endpoint**: `https://<host>/api/stripe/webhook`, API version
   `2026-11-18.endive` (matches `STRIPE_API_VERSION`), events
   `checkout.session.completed`, `customer.subscription.created`,
   `customer.subscription.updated`, `customer.subscription.deleted`. Copy the
   signing secret into `STRIPE_WEBHOOK_SECRET`.
4. Set `STRIPE_SECRET_KEY`, then `VAULT_BILLING_ENABLED=true`, and redeploy.
5. Locally: `stripe listen --forward-to localhost:3000/api/stripe/webhook`
   prints a test signing secret; `stripe trigger customer.subscription.updated`
   exercises the path.
6. Test card 4242 4242 4242 4242 → land on `/vault?welcome=1`; cancel in the
   portal → the member keeps read-only access; founding members are unaffected.

## Repository structure

| Path        | Contents                                                |
| ----------- | ------------------------------------------------------- |
| `src/`      | Application code (App Router pages, components, `lib/`)  |
| `public/`   | Static assets                                           |
| `brand/`    | Brand assets, design references, and `tokens.css`       |
| `scripts/`  | Operational scripts (data, geo, GSC, citations, prices) |
| `etl/`      | Near Me dataset build + DB schema                       |
| `e2e/`      | Playwright browser tests (the Log flow, brand-voice copy lint) |
| `.github/`  | CI: lint, typecheck, build, browser tests on every PR   |
| `CLAUDE.md` | Project context for Claude Code                         |
| `AGENTS.md` | Agent instructions, incl. Next.js 16 conventions        |

## Funding and lab comparisons

The [funding disclosure](https://skinoversteel.com/disclosure) covers referral fees. Hormone Panel handles lab comparisons and seller links. Keep directory entries editorial and link directly to the listed providers.

Directory upkeep (`src/lib/providers.ts`):

- `linkChecked` is the day a person opened the provider's site. Move it only then. The weekly link job fails when one is over 90 days old.
- `record` holds regulator actions, newest first, linked to the regulator's own page. When rechecking a listing, search [FDA warning letters](https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/compliance-actions-and-activities/warning-letters) and the state board. An empty record means we have not listed one, so never publish it as "none".
- Points and grades come from `criteria` alone. Nothing records when each criterion was last verified, so the page doesn't claim a date.
- Any link to hormonepanel.com needs `<PanelDisclosure />` beside it; `seo:check` fails without it.

## Near Me data (Vercel Blob)

The Near Me map and lookup read ~40 MB of data shards (hex layers, POIs per
state, zip centroids) that the ETL writes to `public/data/nearme/`. In
production they are served from a Vercel Blob store under the same relative
paths, so the repo does not carry them:

1. Create a Blob store (Vercel → Storage) and pull `BLOB_READ_WRITE_TOKEN`.
2. After a dataset rebuild: `BLOB_READ_WRITE_TOKEN=… npm run data:upload`
   (idempotent; `--prune` removes stale files, `--dry-run` lists changes).
3. Set `NEXT_PUBLIC_NEARME_DATA_BASE` in Vercel (Production + Preview) to the
   base URL the script prints, e.g.
   `https://<store>.public.blob.vercel-storage.com/data/nearme`, and redeploy.

`public/data/nearme/` is gitignored: the ETL writes it locally and the upload
publishes it. Unset, the app reads the local copies (after running the ETL);
CI sets the variable to the public store URL, which needs no token. The small
build-time summaries (`src/data/nearme/*.json`) stay in git.

The map's geography layer is separate from those shards. Simplified US land,
state, and county outlines (~1 MB) sit under the hex grid as a coastline and
state-line backdrop. The source is committed in `src/data/geo/`; they rarely
change, so regenerate them from us-atlas with `node scripts/build-geo.mjs` if
the boundaries need a refresh. Like the shards, they are served from the Blob
store in production so they stay out of each deployment's build output:

1. `BLOB_READ_WRITE_TOKEN=… npm run geo:upload` (idempotent; `--dry-run`
   lists changes). Prints the base URL.
2. Set `NEXT_PUBLIC_GEO_BASE` in Vercel (Production + Preview) to it, e.g.
   `https://<store>.public.blob.vercel-storage.com/geo`.

Unset, `scripts/stage-geo.mjs` (run on `predev`/`prebuild`) copies the
outlines into `public/geo/` so they serve same-origin — dev, CI, and any build
without the variable keep working with no token. `public/geo/` is gitignored.
The Blob host is already in the CSP `connect-src` for the shards, and the
outlines are fetched by the browser, so an upload is live without a redeploy.

## Notes

- This project uses Next.js 16 — see `AGENTS.md`; check the bundled docs in
  `node_modules/next/dist/docs/` before relying on older conventions.
- SEO canonical URLs are configured via `metadataBase` in `src/app/layout.tsx`.
- Design tokens are the single source of truth in `brand/tokens.css`; derive
  new UI colors and type from tokens, never hardcoded hex.
