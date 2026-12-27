# Skin Over Steel (SOS) — Project Brief

Men's sexual health platform: evidence-graded education + pseudonymous community
+ a protocol-tracking utility app. Model: the best of private forum culture
(structured n=1 logs, earned reputation, private sections) as a modern,
cost-effective web application. Live at skinoversteel.com.

## Positioning (the spine — do not drift from this)

- "The conversation your urologist doesn't have time for."
- Bridges TOWARD medicine, never around it. We are not "what doctors don't know."
- Trust is the product. No supplement-funnel patterns, no hype, no shame.
- ED/function content is YMYL: cite sources, named credentialed reviewers when
  available, visible evidence grades on every claim.

## Hard content lines (enforce in code, seeds, moderation, and copy)

1. Harm reduction, not DIY. For SUPERVISED
   prescription therapies (trimix, PDE5, TRT) we publish the dosing and
   reversal numbers a competent program already prints on its patient
   handout, framed as literacy and cited to that source; titration, first
   in-office dose, and adjustment stay the prescriber's call. Gray-market
   and unsupervised compounds (peptides, "wolverine blend", honey packets,
   retatrutide) get education and warning signs, NEVER a self-treatment
   protocol. UGC never prescribes to others.
2. NEVER how-to technique protocols for physically risky enhancement
   procedures. Risk landscape, warning signs, "when to seek care" — yes.
   Instructions — no.
3. Community guideline: "share your experience, don't prescribe to others."
4. Mental-health/crisis resources are a permanent nav item ("Get support now"),
   never buried.
5. No phallic innuendo anywhere in marks, icons, illustrations, or microcopy.
   Dignity over cleverness, always.

## Evidence grading system (brand component, render as outline badges)

| Grade | Shape | Field | Light |
| --- | --- | --- | --- |
| Established | Check | #5FB58A | #37704F |
| Emerging | Half circle | #D9A84E | #83600F |
| Anecdote | Quotation mark | #949FAB | #5C6873 |
| High risk | Filled triangle | #FF4A3D | #9E3220 |

Use EvidenceBadge for an outlined label with a distinct shape. Established means
the claim is supported by major clinical guidelines, strong and consistent
peer-reviewed research, or authoritative public-health and regulatory evidence
within its scope. Individual findings still have limits. Emerging covers early or mixed research,
Anecdote marks individual reports, and High risk flags evidence of injury.

## Brand system

Human Signal uses steel chrome and paper reading surfaces. See
docs/design/field-theme.md, brand/tokens.css and src/app/surfaces.css.

- Use Newsreader for article titles and reading, IBM Plex Sans for UI and
  IBM Plex Mono for numbers and units.
- Copper marks editorial emphasis and active navigation. Reserve cyan for
  instrumentation and focus, red for safety.
- Keep clinician letterheads light and print pages on white.
- Use .sos-paper for new reading surfaces. The .sos-journal alias is temporary.

Voice (one publication; the December 2026 decks and summaries are the standard):
- Interface: short and factual. Say what the thing does and what happens next.
  No confetti, no guilt. No serial comma unless the list would be ambiguous.
- Editorial: warm, direct about anatomy and feelings, specific, "you". Start
  with a situation, a fact or an action. Humor is welcome unless it makes a
  clinician the villain, shames the reader or hides the point.
- After-hours: scenes and dialogue are welcome. Keep safety lines plain.
- "Bring it to a clinician" is enough. Don't call it the smart or strong move.
- Don't announce honesty ("the honest part"), lean on "actually" for emphasis,
  stack metaphors or set up a framing only to deny it. End on the next step,
  not a recap.
- A body never sounds more certain than its deck or its source.
- Curly quotes in visible prose.
- Say: erectile function, members, evidence grade, signal, workup.
- Avoid: "performance," "manhood," "cure," "hack" (noun), guarantees.

One name for each thing (`tests/copy-terms.test.ts` catches the worst drift):

| Use | For | Not |
| --- | --- | --- |
| SHIM score (IIEF-5) | the tool and its result | "erectile-function score", "SHIM questionnaire" |
| SHIM self-check | the act of taking it | bare "self-check" on first mention on a page |
| Free testosterone calculator | the tool | "Bioavailable testosterone calculator" (the result keeps "bioavailable testosterone") |
| Treatment cost estimator | the tool | "cost calculator", "ED-treatment cost estimator" |
| Appointment sheet | the one-page worksheet | variants |
| Clinician Prep Packet, then Prep Packet | the saved bundle | "Patient Visit Summary" as a page name |
| Compare providers | the action that opens `/directory` | "Find a provider" |
| Find care near you | the action that opens `/near-me` | "Find nearby care" |
| evidence grade | the rating | "evidence label" |
| High risk | the grade | "High Risk" |
| ZIP code | US postal code | "zip" in visible text |
| editorial desk | the team, lower case | "Editorial Desk" |
| clinician | the default | "doctor", except in quotations, scenes and survey wording |
| prescriber | the person responsible for a medicine or dose | "clinician" where only the prescriber applies |

Nav labels stay Learn, Tools, Near me, Directory and The Log. A search `<title>`
may keep a searched phrase such as "SHIM questionnaire"; the H1, breadcrumb, card
and `shareTitle` use the canonical name.

## Product model

- Open Floor (free, public, indexable): education library w/ structured data
  (MedicalWebPage, FAQPage schema), citations — the SEO/AI-agent surface.
- The Vault (free membership): The Log + full community + research briefs.
- Charter (earned via Signal Score, never sold): moderation, early features.
- The Log: n=1 protocol tracker. baseline → intervention → weekly metrics →
  outcome. Private by default, publishable with auto-attached evidence grade,
  one-page PDF "clinician export."
- Signal Score: earned from completed logs, citations, "signals" received
  (signals replace likes; meaning = "heard, you're not alone"). Not purchasable.
- Pseudonymity by design: auto-generated handles, initials avatars with copper
  ring, tenure marks ("member · 8 mo · 3 logs").

## Safety layer + referral/monetization model

Thesis: get ahead of the harm, put the solution front-and-center, and earn trust
that later converts to transparent referral revenue. Reducing harm IS the funnel.

- **Safety layer ("Get support now"):** harm-reduction first, permanent nav.
  Flagship = trimix priapism emergency. Prolonged erection (>4 hrs) is a true
  emergency (ischemic priapism → permanent damage). /support publishes a
  clock-based rescue ladder with the rescue doses from standard patient
  handouts (pseudoephedrine, diphenhydramine, terbutaline, phenylephrine
  intracavernosal) plus what the ER does per AUA/SMSNA 2022 (blood gas,
  aspiration + phenylephrine, shunt, the >36h cliff), every number attributed
  to its source, with unambiguous ER escalation at the 4-hour mark. The
  numbers are literacy per hard line #1; the framing is always "your
  prescriber's sheet first, ER at 4 hours", never "treat it yourself at home".
  Mental-health/crisis resources live here too.
- **Product-form transparency (consumer protection):** teach users to read what
  they're actually buying — gray-market "ziplock of premix" (red flag) vs
  licensed-pharmacy lyophilized vial vs properly reconstituted peptide hormone —
  for bremelanotide, trimix, etc. This is a quality/safety literacy tool, NOT a
  sourcing guide for gray-market product.
- **Referral/affiliate directory (the revenue):** transparent, competitive
  directory of LICENSED providers who compete on the trust standard, never
  pay-to-rank: blood testing (androgen monitoring + insulin/metabolic panels),
  compounding pharmacies, and telemedicine (the legitimate Rx channel). FTC
  disclosure required; a paid relationship can NEVER move an evidence grade or a
  ranking. Gate every listing on legitimacy (licensed, prescription-based).
- **Drug-tier guardrail (critical — differentiate by legal status):**
  - Trimix = legitimately compounded Rx (alprostadil/papaverine/phentolamine).
    OK for education + licensed-pharmacy/telemed referral.
  - Bremelanotide = FDA-approved as Vyleesi (premenopausal women, HSDD);
    off-label in men; also compounded. Education + licensed referral with
    off-label disclosure.
  - Retatrutide = INVESTIGATIONAL (Lilly, Phase 3), NOT FDA-approved and NOT
    lawfully compoundable. EDUCATION-ONLY, EMERGING/ANECDOTE grade, explicit
    "no legitimate pharmacy channel exists" warning. Do NOT build buy/referral
    flows for it. Revisit only if it earns approval; verify current status
    whenever it comes up.

## Stack and roadmap

One repo, one stack: **Next.js 16** (App Router) on Vercel. The Open Floor is
statically generated; The Log and community features ship in the same app so
they share tokens, components, and the article data. See AGENTS.md.

Shipped: Open Floor library, tools, /support, /methodology, provider directory,
The Log (`/log`, browser-only, clinician export).
Built, dark behind `VAULT_ENABLED` (Phase 1 foundation): the Vault: Neon
Postgres + Drizzle (`vault` schema, committed migrations in /drizzle,
cascade deletes from users), Auth.js v5 email magic link via Resend,
pseudonymous handles, The Log persisted per member, Save to Vault import,
account page (handle, export, hard delete).
Phase 2 (built): the Vault is FREE, with no payment code (Stripe was removed
in Dec 2026; the old `stripe_*` columns and table stay, unused). Joiners get a
permanent "founding" entitlement. Members without an active entitlement keep
read-only access to their own records.
Server-rendered clinician PDF. Magic-link throttle.
Next: a named clinician reviewer on every article (the system is built, the
registry is empty: docs/review/clinician-review.md).

## Repo conventions

- The Next app imports /brand/tokens.css. Use its tokens for new UI
  colors and typography. Keep the server-side share palette in sync.
- The Log has ONE storage contract, `LogRepository` (src/lib/log-repo/types.ts):
  `LocalLogRepo` (localStorage `sos.log.v1`, the free /log; never change its
  format) and `DbLogRepo` (Postgres). `DbLogRepo` is constructed with the
  session's user id and EVERY statement filters on it; keep it that way, and
  never accept a user id from the client. No dose/unit/frequency field may be
  added to either (hard line #1); a unit test checks the schema.
- No tool asks for a dose, frequency or titration either (the cost estimator
  counts vials filled). The Log's one free-text regimen line records what was
  prescribed or taken. `e2e/tool-output.spec.ts` checks the field labels.
- A clinician sheet passes `ClinicianLetterhead` only the `grades` it shows.
  Prices and other non-clinical figures never carry an evidence badge.
- Number fields hold what was typed until it is valid; never reset them midway.
- Forms on prerendered pages stay `inert` until React is ready (`ReadyForm` or
  `useReady`), so nothing typed early is lost.
- Access rule: WRITES require `requireMember()`; READING your own records
  requires only `requireViewer()`. Never lock a member out of their own record
  for a lapsed membership. Never downgrade a `founding` entitlement.
- Review dates are claims. `reviewed` moves only when someone re-checks the
  article against its sources; `updated` records any later edit to its words,
  FAQ or grade (`npm run articles:dates` compares both with git). Log grade
  changes and corrections in `changes`, which feeds /updates.
- Pages outside /learn date their words in `src/lib/page-dates.ts`; it feeds the
  sitemap and `dateModified`. It is an edit date: never publish `lastReviewed`
  for a page with no recorded review.
- A page that sets `openGraph` must name `SITE_CARD` or have its own
  opengraph-image.tsx, plus its own canonical. `seo:check` fails otherwise.
- Links to hormonepanel.com (our sister site, our only revenue) carry
  `<PanelDisclosure />` beside them; `seo:check` enforces it. Directory grades
  come from `criteria` points alone, regulator actions show in `record`, and
  `linkChecked` never stands in for a criteria review.
- Articles on investigational compounds never link to /directory. Send readers
  to /guides/finding-care.
- A clinician byline needs a real, licensed person in src/lib/reviewers.ts who
  approved the current text. Never add a placeholder reviewer.
- The Vault is flag-gated: with `VAULT_ENABLED` unset, no Vault route answers
  and public pages carry no Vault markup (`seo:check` fails on the word). New
  Vault UI must keep that true. Launch steps: docs/vault-launch.md.
- Never put a raw `Date` in a Drizzle `sql` template: the production driver
  rejects it and PGlite does not. Never log a query's values.
- Tests: `npm test` (node:test suites + Vitest with PGlite, in-memory
  Postgres running the real migrations); `npm run test:e2e` (Playwright);
  `npm run test:vault` (Playwright, flag on, disposable local Postgres).
- Accessibility floor: body and quiet text ≥7:1 contrast on E0–E2, visible focus states,
  prefers-reduced-motion respected (Morse loading animation must degrade to
  static).

---

@AGENTS.md
