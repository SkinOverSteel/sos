# Launching the free founding Vault

What has to be true before `VAULT_ENABLED=true` goes to production, in order.
The code is ready; everything open below needs an account, a decision or a
person. Turning the flag on is the owner's call and nobody else's.

Billing stays off (`VAULT_BILLING_ENABLED` unset). With it off there are no
prices, no Checkout and no Stripe calls, and everyone who picks a handle gets a
permanent founding membership. That promise can't be taken back later, so it is
part of the decision to launch.

## 1. Decide

- [ ] **Health-privacy law.** The Vault stores sexual-health records tied to an
      email address. Ask a lawyer whether consumer health data laws (Washington's
      My Health My Data Act and similar state laws, GDPR for visitors from Europe)
      require a separate consent step or a separate health data policy. Today
      sign-up has neither.
- [ ] **Age.** `/privacy` says the site is for adults. Sign-up does not ask.
- [ ] **Who answers** privacy@skinoversteel.com, and how fast.
- [ ] **How open the door is.** With the flag on, the only public link into the
      Vault is "Save to Vault" on `/log`. That suits a quiet start. A wider launch
      needs a link in the navigation or on the homepage.
- [ ] **The waitlist.** The homepage form hides itself when the flag is on. If
      people have joined, decide when they get the email.

## 2. Set up the accounts

- [ ] **Neon.** Use one database branch for production and a separate one for
      Preview, so a preview can never touch member records. Check the plan's
      history retention: deleted records stay recoverable by the owner for that
      long, and `/privacy` says it is short.
- [ ] **Migrations**, once per branch, from a machine with the repo:
      `DATABASE_URL_UNPOOLED=<direct url> npx drizzle-kit migrate`. This creates
      the `vault` schema and Drizzle's own `drizzle` bookkeeping schema, nothing
      else.
- [ ] **Resend.** Verify the sending domain (SPF, DKIM and return-path records)
      and create a key limited to sending. `EMAIL_FROM` must use that domain. Turn
      click and open tracking off: tracked links would send the sign-in token
      through a redirect.
- [ ] **Vercel variables**, separate values for Preview and Production, marked
      sensitive:

      | Variable | Value |
      | --- | --- |
      | `DATABASE_URL` | Neon pooled URL |
      | `DATABASE_URL_UNPOOLED` | Neon direct URL (migrations only) |
      | `AUTH_SECRET` | 32+ random bytes from `npx auth secret`, different per environment. Changing it cancels pending links and resets the throttle |
      | `RESEND_API_KEY` | Resend sending key |
      | `EMAIL_FROM` | `Skin Over Steel <signin@skinoversteel.com>` |
      | `VAULT_ENABLED` | `true`, Preview first |
      | `VAULT_BILLING_ENABLED` | leave unset |

      Changes to variables take effect on the next deployment, and `/`, `/log` and
      `/privacy` read the flag at build time. Always redeploy.

## 3. Rehearse on Preview

CI runs the member journey against a real Postgres (`npm run test:vault`) but
fakes the email. Only a preview proves delivery. With two real inboxes, one of
them Gmail or Outlook:

- [ ] The link arrives within a minute, outside spam, and names no health topic.
- [ ] The link opens "Finish signing in", the button signs you in, and using the
      link again is refused.
- [ ] Pick a handle; the account page says "Founding member · no charge".
- [ ] Record a protocol, a check-in and an outcome. Open the PDF on a phone.
- [ ] Fill in `/log` signed out, choose Save to Vault, sign in, and confirm the
      entries arrived. With lab history present the browser copy stays.
- [ ] Export the account, delete it, and check in Neon that the user is gone.
- [ ] Read the Vercel function logs: no email addresses, notes or links.

## 4. Launch

- [ ] In `src/app/privacy/page.tsx` set `UPDATED`, and in `src/lib/page-dates.ts`
      the `/privacy` date, to launch day. The policy promises to change before
      accounts open, and the Vault section appears with this deploy.
- [ ] Set the production variables, then `VAULT_ENABLED=true`, and redeploy.
- [ ] Repeat the first five rehearsal steps on production with your own address.
- [ ] Watch for a day: Vercel errors, Resend bounces and complaints, Neon
      connections.

## 5. Turn it off

Unset `VAULT_ENABLED` and redeploy. Every Vault route answers 404 again and no
data is lost. While it is off, members can't reach, export or delete their
records, so tell them, and handle deletion requests by email. Delete the row in
`vault.users`: every record they own goes with it. Then delete their address from
`vault.verification_tokens`.

If a leak is suspected: turn it off, change the Neon password, `AUTH_SECRET` and
the Resend key, then empty `vault.sessions` and `vault.verification_tokens` so
every session ends. Changing `AUTH_SECRET` alone does not sign anyone out.

## Known limits at launch

- A database outage shows the site's plain error page, and text typed into the
  unsaved form can be lost.
- Expired sessions and links are deleted the next time someone asks for a link,
  not on a schedule. They stop working on time either way.
- There is no admin screen. Support means reading Neon directly, so limit who has
  access.
- The community forum isn't built. `/api/discourse/sso` answers 503 until its two
  variables are set; leave them unset.
