import { SITE_CARD } from "@/lib/page-metadata";
import Link from "next/link";
import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import { vaultEnabled } from "@/lib/vault/flags";
import { Prose } from "@/components/Prose";

export const metadata: Metadata = {
  title: "Privacy",
  description: vaultEnabled()
    ? "Learn what stays in your browser, what happens when you save a Log to Vault, how site analytics work and how to delete your data."
    : "Learn what stays in your browser, what happens when you send a report or join the waitlist, how site analytics work and how to delete your data.",
  alternates: { canonical: "/privacy" },
  openGraph: {
    title: "Privacy",
    description:
      "What Skin Over Steel collects, and what it doesn't. The self-check tools run in your browser. We set no tracking cookies and never sell your information.",
    url: `${SITE.url}/privacy`,
    siteName: SITE.name,
    images: [SITE_CARD],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy",
    description:
      "What Skin Over Steel collects, and what it doesn't. The self-check tools run in your browser. We set no tracking cookies and never sell your information.",
  },
};

const UPDATED = "December 24, 2026";
const CONTACT = "privacy@skinoversteel.com";

export default function PrivacyPage() {
  const vault = vaultEnabled();
  return (
    <div className="sos-container">
      <p className="sos-kicker" style={{ marginBottom: "14px" }}>
        Privacy
      </p>
      <h1 className="sos-h1" style={{ marginBottom: "16px" }}>
        What we collect, and what we don&apos;t
      </h1>
      <p className="sos-note" style={{ marginBottom: "32px" }}>
        Skin Over Steel&apos;s privacy policy. Last updated {UPDATED}.
      </p>

      <div className="sos-card sos-card--deep" style={{ marginBottom: "8px" }}>
        <Prose size="base">
          The self-check and testosterone calculator run in your browser. Their
          results can stay there after the tab closes. ZIP searches, report
          submissions, and waitlist signups work differently.
        </Prose>
      </div>

      <Section title="What stays in your browser">
        <Prose>
          The self-check saves your erectile-function score, severity band, and
          date. Calculating your own free testosterone saves the lab values,
          estimates and date. Free testosterone examples and research results
          stay out of the packet. The cost tool saves a summary only when you
          select Save to Prep Packet. All three use this browser’s Clinician Prep Packet.
          Open the packet and choose Clear All Saved Data to remove it.
          The Log stores its entries separately and has its own delete control.
          Lab history is included in your downloaded Log backup. You can choose
          to show recent readings on the clinician sheet.
          On a shared device, anyone who can open the same browser profile may
          be able to see saved entries. Printed and downloaded copies are
          separate from browser storage.
        </Prose>
      </Section>

      <Section title="Near Me searches and reports">
        <Prose>
          Submitting a ZIP from the homepage includes it in the results URL,
          which can remain in browser history.
        </Prose>
        <Prose>
          If reporting is open and you submit a report, your report fields and
          a browser-generated identifier go to our moderation queue. Approved
          information may appear in the dataset. Keep personal details and
          medical history out of report notes.
        </Prose>
      </Section>

      <Section title="The waitlist, and your email">
        <Prose>
          If you join the membership waitlist, we collect one thing: the email
          address you enter. We use double opt-in, so you receive a confirmation
          email and are added only once you click it. That keeps anyone else from
          signing you up, which matters on a subject like this one.
        </Prose>
        <Prose style={{ marginTop: "16px" }}>
          We use your email only to tell you when membership opens and to send the
          occasional update. We do not sell, rent, or share your address, and you
          can unsubscribe from any email in one click. The list is handled by{" "}
          <a href="https://buttondown.com" target="_blank" rel="noopener noreferrer">
            Buttondown
          </a>
          , a United States email provider that processes it on our behalf and
          never for their own purposes. Our legal basis is your consent, which you
          can withdraw whenever you like.
        </Prose>
      </Section>

      {vault && (
        <Section title="Vault accounts">
          <Prose>
            A Vault account holds a handle you choose, the email you sign in
            with, and the protocols you record: baselines, lab results you type
            in, weekly check-ins, and outcomes. There is no real-name field. Your
            email is used to send sign-in links and billing receipts and is never
            shown to other members. Signing in sets one strictly necessary
            session cookie. Sign-in links expire after 15 minutes. Sessions last
            up to 30 days between renewals. Expired records are removed when
            another sign-in link is issued. Sign out everywhere in Account
            to revoke existing sessions and pending links.
          </Prose>
          <Prose style={{ marginTop: "16px" }}>
            Deleting your account (Account, then Delete account) immediately and
            removes your handle, email, every protocol and every entry in it from
            our database, and cancels any subscription. There is no grace period.
            Our database host keeps a short recovery history that expires on its
            own; we do not restore deleted accounts from it. Payments are handled by
            Stripe, which keeps the invoice records tax law requires; we never
            see or store your card. Sign-in emails are sent through Resend, which keeps its own delivery log, and
            account data is stored with Neon (Postgres), both in the United
            States and both processing it only on our behalf.
          </Prose>
          <Prose style={{ marginTop: "16px" }}>
            You can download everything your account holds as one JSON file
            (Account, then Export my data) at any time, before or instead of
            deleting it.
          </Prose>
          <Prose style={{ marginTop: "16px" }}>
            The free Log at /log stays in your browser and is
            only moved into an account if you choose Save to Vault. Once your
            account has it, we try to delete the unchanged browser copy.
            If you have lab history, we keep the browser copy and exclude those
            readings from the transfer. Any values typed into notes go with the notes.
            If storage is blocked or the copy changed, check the Log on that
            device. Signing out does not erase local logs or downloads.
          </Prose>
        </Section>
      )}

      <Section title="Analytics and server logs">
        <Prose>
          We use privacy-friendly, aggregate analytics (Vercel Analytics) to see
          which pages get read. It also counts clicks on a small set of links:
          the ones that lead to the lab checklists and the provider directory,
          and outbound links to hormonepanel.com and directory providers. Those counts record
          which link was used and on which page. We also count actions such as
          running the testosterone calculator or pinning a lab or cost estimate for comparison.
          Those events exclude lab values, results and prices. On the home,
          library and tools landing pages, we also count broad ratings for
          loading speed, responsiveness and layout stability. These ratings
          exclude input values and clicked elements. We exclude the Log,{vault ? " Vault," : ""} appointment sheet,
          prep packet, support, location tools and erectile function score
          from page and event tracking. We strip query strings and fragments
          from analytics page URLs. Vercel Analytics is
          cookieless. It does not follow you across other sites, and it does
          not build a profile of you. Like any website,
          our host also keeps standard server logs, including IP addresses, to run
          and protect the site; those are kept briefly and are not used to
          identify you.
        </Prose>
      </Section>

      <Section title="Leaving the site: the provider directory">
        <Prose>
          When you follow a link to hormonepanel.com, our sister site, or a provider, that
          site’s privacy policy applies. Lab links on hormonepanel.com may
          include a referral tag. <Link href="/disclosure">How referrals work</Link>
        </Prose>
      </Section>

      <Section title="What we do not do">
        <ul className="sos-prose" style={list}>
          <li>We do not sell, rent, or trade your personal information. Ever.</li>
          <li>We set no advertising or cross-site tracking cookies.</li>
          <li>We do not buy email lists, or add anyone who did not opt in.</li>
          {vault ? (
            <li>We do not ask for, or store, your real name. Vault members are known only by handle.</li>
          ) : (
            <li>
              We do not run accounts or a community yet. If that changes, this
              policy will be updated first.
            </li>
          )}
        </ul>
      </Section>

      <Section title="Your choices and rights">
        <Prose>
          You can unsubscribe from the waitlist at any time using the link in any
          email. You can also ask us to show you, correct, or delete the email we
          hold for you. Write to{" "}
          <a href={`mailto:${CONTACT}`}>{CONTACT}</a> and we will take care of it.
          We honor these requests wherever you live, including the access and
          deletion rights under the GDPR (Europe and the UK) and the CCPA/CPRA
          (California).
        </Prose>
      </Section>

      <Section title="Where your data is handled">
        <Prose>
          Skin Over Steel is operated from the United States, and our providers
          (Vercel for hosting and analytics, Buttondown for email) process data in
          the United States. If you sign up from outside the US, you are asking us
          to hold your email here.
        </Prose>
      </Section>

      <Section title="Age">
        <Prose>
          This is adult health education, and it is not directed at anyone under
          18. Please do not submit your email if you are under 18.
        </Prose>
      </Section>

      <Section title="Changes, and how to reach us">
        <Prose>
          If we change this policy, we will update the date at the top and flag
          anything material. Questions about privacy, or a request about your data,
          go to <a href={`mailto:${CONTACT}`}>{CONTACT}</a>; a postal address is
          available on request.
        </Prose>
      </Section>
    </div>
  );
}

const list: React.CSSProperties = {
  listStyle: "none",
  display: "flex",
  flexDirection: "column",
  gap: "12px",
  fontSize: "16px",
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginTop: "44px" }}>
      <h2 className="sos-h2" style={{ marginBottom: "16px" }}>
        {title}
      </h2>
      {children}
    </section>
  );
}
