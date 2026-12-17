# Skin Over Steel

**The conversation your urologist doesn't have time for.**

Evidence-graded men's sexual-health education, a harm-reduction safety layer,
and a transparent directory of licensed providers. We bridge toward medicine,
never around it. Live at **[skinoversteel.com](https://skinoversteel.com)**.

## The funnel: trust first, referral last

| Stage | Surface | Job |
| --- | --- | --- |
| **Find** | Open Floor: [`/learn`](https://skinoversteel.com/learn), [`/tools`](https://skinoversteel.com/tools), [`/methodology`](https://skinoversteel.com/methodology) | Answer the search, free and indexable. Every claim carries an evidence grade; pages emit `MedicalWebPage` / `FAQPage` schema plus `llms.txt` for AI agents. |
| **Protect** | [`/support`](https://skinoversteel.com/support) (permanent nav) | Harm reduction first: priapism rescue ladder, "ER at 4 hours", crisis resources. Reducing harm *is* the funnel. |
| **Engage** | [The Log](https://skinoversteel.com/log) | Private n=1 tracker with a one-page clinician export. No account, stored in the browser. |
| **Refer** | [`/directory`](https://skinoversteel.com/directory), [`/labs`](https://skinoversteel.com/labs), [`/near-me`](https://skinoversteel.com/near-me) | Licensed labs, compounding pharmacies and telemedicine, ranked on a trust standard. Payment never moves a rank or a grade ([disclosure](https://skinoversteel.com/disclosure)). |
| **Retain** | The Vault (behind `VAULT_ENABLED`) | Pseudonymous membership: The Log synced, community, research briefs. Free at launch; founding members keep it. |

Evidence grades: **Established** · **Emerging** · **Anecdote** · **High risk**.
Hard content lines (harm reduction, not DIY; no prescribing in UGC) live in
[`CLAUDE.md`](CLAUDE.md) and are enforced in code.

## Quick start

Node.js 20+. No environment variables needed locally.

```bash
npm install && npm run dev   # http://localhost:3000
npm test                     # unit + in-memory Postgres
npm run test:e2e             # Playwright
```

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind v4 · Vercel · Neon + Drizzle (Vault).

## Docs

- [Operations](docs/operations.md): scripts, env vars, API routes, the Vault, billing, Near Me data
- [`CLAUDE.md`](CLAUDE.md): positioning, content lines, brand system
- [`AGENTS.md`](AGENTS.md): agent notes and Next.js 16 conventions
- [Field theme](docs/design/field-theme.md) · [Near Me methodology](docs/near-me/methodology.md) · [Security](SECURITY.md)
