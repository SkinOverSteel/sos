import { PAGE_DATES } from "@/lib/page-dates";
import { SITE_CARD } from "@/lib/page-metadata";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { SITE } from "@/lib/site";
import { hasReferralListings } from "@/lib/providers";

const modified = PAGE_DATES["/disclosure"];
export const metadata = {
  title: "How Skin Over Steel is funded",
  description: "See how referral fees from Hormone Panel fund Skin Over Steel, where we disclose financial relationships and what happens when you follow a link.",
  openGraph: {
    title: "How Skin Over Steel is funded",
    description: "See how referral fees from Hormone Panel fund Skin Over Steel and how we disclose financial relationships.",
    url: `${SITE.url}/disclosure`,
    siteName: "Skin Over Steel",
    images: [SITE_CARD],
    type: "website",
  },
  alternates: { canonical: "/disclosure" },
};

export default function DisclosurePage() {
  return (
    <article className="sos-container">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: metadata.title,
        url: `${SITE.url}/disclosure`,
        dateModified: modified,
        publisher: { "@id": `${SITE.url}/#org` },
      }} />
      <h1 className="sos-h1">{metadata.title}</h1>
      <div className="sos-prose">
        <p>Our only revenue comes from referral fees. If you follow a lab link on our sister site, <a href="https://hormonepanel.com">hormonepanel.com</a>, we may earn a fee.</p>
        {!hasReferralListings() && <p>No provider in our <Link href="/directory">directory</Link> pays us, and no business pays to appear in <Link href="/near-me">Near me</Link>.</p>}
        <h2 className="sos-h2">What determines a grade or a rank?</h2>
        <p>A paid relationship never moves an evidence grade or a ranking. We <Link href="/methodology">grade claims</Link> by the strength of the research. We rank providers by the weighted criteria in the <Link href="/directory">directory</Link>. Removing a referral agreement leaves both results unchanged.</p>
        <h2 className="sos-h2">What “we sell nothing” means</h2>
        <p>We sell no products or supplements and carry no inventory. The seller takes your order and payment.</p>
        <h2 className="sos-h2">Found an error?</h2>
        <p><Link href="/corrections">Report a correction</Link></p>
        <p className="sos-note">Last updated <time dateTime={modified}>December 24, 2026</time></p>
      </div>
    </article>
  );
}
