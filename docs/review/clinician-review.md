# Clinician review

How an article earns a "Medically reviewed by" byline. As of 2026-12-24 the
registry is empty and every article shows "Editorial review, no clinician
credited."

## Before the first byline

Collect from the clinician and keep the written approval outside this public
repository:

- name exactly as licensed, credentials and specialty
- a public license record (state board or NPI registry), opened and matched by us
- a disclosure sentence covering payment for the review and any relationship
  with a listed provider, pharmacy or manufacturer
- written consent to be named, with a link to their own profile if they want one

A reviewer who works for or is paid by a directory listing should not sign off
on articles that link to it. A review never changes a provider's rank.

## Adding a sign-off

1. Add the clinician to `reviewers` in `src/lib/reviewers.ts`. Their profile
   appears at `/authors/{slug}` and in the sitemap.
2. On the article in `src/lib/articles.ts`, set
   `clinicianReview: { by: "{slug}", date: "YYYY-MM-DD" }`, using the day they
   approved the text that is live.
3. If they asked for changes, publish those first and have them approve the
   final wording. Otherwise the byline adds "Edited since this review."
4. Run `npm test`. An unknown reviewer or an incomplete record fails.

The byline, profile, library card, `/methodology` count and structured data
all read from those two records.

## First four articles

These carry the most clinical weight for new readers. Questions below come
from an editorial read. A clinician decides the answers.

| Article | Ask the reviewer |
| --- | --- |
| [ED workup](https://skinoversteel.com/learn/ed-workup) | Is the description of when specialized testing is indicated complete? Should cardiovascular risk assessment before treatment be more prominent? |
| [PDE5 lineup](https://skinoversteel.com/learn/pde5-lineup) | Are the onset, food and duration figures right for each drug? Several table rows carry no citation. Is the alpha-blocker caution specific enough? Should riociguat be named beside nitrates? |
| [Read your labs](https://skinoversteel.com/learn/read-your-labs) | Is "low if < ~300 ng/dL" framed with enough context on assay and lab range? Is a HOMA-IR cut point of 2.5 appropriate to print? |
| [Testosterone therapy](https://skinoversteel.com/learn/testosterone-therapy) | The article describes a PSA baseline "in men over 40". Our [lab checklist](https://skinoversteel.com/labs#baseline), taken from the Endocrine Society guideline, says ages 55 to 69, or 40 to 69 at increased risk, for men who choose monitoring. Which wording should both pages use? |

After these, take the urgent pages: priapism-clock, penile-injections,
stuck-cock-ring and /support. All four had safety corrections on 2026-12-15.
