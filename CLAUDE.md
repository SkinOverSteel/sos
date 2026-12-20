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
| Emerging | Bars | #D9A84E | #83600F |
| Anecdote | Dot | #949FAB | #5C6873 |
| High risk | Triangle | #FF4A3D | #9E3220 |

Use EvidenceBadge for an outlined label with a distinct shape. Established means
the claim is supported by major clinical guidelines, strong and consistent
peer-reviewed research, or authoritative public-health and regulatory evidence
within its scope. Individual findings still have limits. Emerging covers early or mixed research,
Anecdote marks individual reports, and High risk flags evidence of injury.

## Brand system

Human Signal is the live field theme. See docs/design/field-theme.md and
brand/tokens.css. Earlier HTML guides in brand/ document previous directions.

- Newsreader for editorial headings and long-form reading, IBM Plex Sans
  for UI and summaries, system monospace for labels and instrument data.
- Use copper (#E7A37A, --sos-skin) for human emphasis, static Morse
  (··· ––– ···) and the decorative wave. Signal cyan (#5CC8E0,
  --sos-signal) identifies actions, active states and data.
- Keep clinician letterheads light and print pages on white.

Warm palette (alternate, `[data-theme="warm"]`):
- E0 #FAF5EE cream page · E1 #F4ECE1 panel · E2 #FFFFFF card · E3 #EFE4D5 raised
- lines #E4D7C6 / #EFE6D9 · ink #2A2320 / #4C433B / #6B5F53
- Accent terracotta #B0462A (hover #8E3620) — the ONLY warm color, ~10% of any
  screen; a vital "blood-flow / warm-oil" read, deepened to clear AA on cream.
- Grades deepened for cream: established #37704F, emerging #83600F, anecdote
  #5C6873. Medical-emergency red #B81E12 — a deeper true-crimson, kept
  deliberately distinct from the accent so a safety signal never reads as a CTA.
Dark palette (alternate, `[data-theme="dark"]`):
- E0 #12161A page · E1 #191E24 panel · E2 #21272E card · E3 #2A313A raised
- lines #333B44 / #272E36 · text #E8EAEC / #AEB6BD / #8F99A3
- Copper #C97438 (hover #E08A47) — the one warm color on dark
Light palette (alternate, `[data-theme="light"]`; backs the clinician print
export): bg #EFF1F2 (cool, not cream), ink #242A31, copper #B15C24, tint #F3E3D6.

Voice:
- UI = instrument voice: terse mono, factual, no confetti, no guilt.
- Editorial/community = human voice: warm, direct about anatomy and feelings,
  "talk to a clinician" framed as the smart move.
- Say: erectile function, members, evidence grade, signal, workup.
- Avoid: "performance," "manhood," "cure," "hack" (noun), guarantees.

## Product model

- Open Floor (free, public, indexable): education library w/ structured data
  (MedicalWebPage, FAQPage schema), citations — the SEO/AI-agent surface.
- The Vault (paid membership): The Log + full community + research briefs.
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
Phase 2 (built): the Vault launches FREE (`VAULT_BILLING_ENABLED` off);
joiners get a permanent "founding" entitlement. Stripe is wired and tested
but dormant. Lapsed members keep read-only access to their own records.
Server-rendered clinician PDF. Magic-link throttle.
Next: a named clinician reviewer on every article; turn billing on when the
community earns it.

## Repo conventions

- The Next app imports /brand/tokens.css. Use its tokens for new UI
  colors and typography. Keep the server-side share palette in sync.
- The Log has ONE storage contract, `LogRepository` (src/lib/log-repo/types.ts):
  `LocalLogRepo` (localStorage `sos.log.v1`, the free /log; never change its
  format) and `DbLogRepo` (Postgres). `DbLogRepo` is constructed with the
  session's user id and EVERY statement filters on it; keep it that way, and
  never accept a user id from the client. No dose/unit/frequency field may be
  added to either (hard line #1); a unit test checks the schema.
- Access rule: WRITES require `requireMember()`; READING your own records
  requires only `requireViewer()`. Never lock a member out of their own record
  for a lapsed payment. Never downgrade a `founding` entitlement.
- The Vault is flag-gated: with `VAULT_ENABLED` unset, no Vault route answers
  and public pages carry no Vault markup. New Vault UI must keep that true.
- Tests: `npm test` (node:test suites + Vitest with PGlite, in-memory
  Postgres running the real migrations); `npm run test:e2e` (Playwright).
- Accessibility floor: body text ≥7:1 contrast on E0–E2, visible focus states,
  prefers-reduced-motion respected (Morse loading animation must degrade to
  static).

---

@AGENTS.md
