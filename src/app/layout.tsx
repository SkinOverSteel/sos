import type { Metadata, Viewport } from "next";
import Link from "next/link";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { TrackClicks } from "@/components/TrackClicks";
import { siteJsonLd } from "@/lib/jsonld";
import { Wordmark } from "@/components/Wordmark";
import { MorseSOS } from "@/components/MorseSOS";
import "./globals.css";
import "@/assets/brand/graphics.css";

const newsreader = localFont({
  variable: "--font-newsreader",
  src: [
    { path: "./_fonts/newsreader-normal.woff2", weight: "200 800", style: "normal" },
    { path: "./_fonts/newsreader-italic.woff2", weight: "200 800", style: "italic" },
  ],
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const plexSans = localFont({
  variable: "--font-ibm-plex-sans",
  src: [
    { path: "./_fonts/ibm-plex-sans-normal.woff2", weight: "100 700", style: "normal" },
    { path: "./_fonts/ibm-plex-sans-italic.woff2", weight: "100 700", style: "italic" },
  ],
  display: "swap",
});

// Field page token: colors the mobile browser chrome (address bar) before the
// manifest loads. Matches manifest theme_color/background_color (the field
// theme's E0 obsidian floor).
export const viewport: Viewport = {
  themeColor: "#20282b",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://skinoversteel.com"),
  title: {
    default: "Skin Over Steel",
    template: "%s | Skin Over Steel",
  },
  description:
    "Evidence-graded men's sexual-health education, private self-assessment tools, and a transparent directory of licensed providers. The conversation your urologist doesn't have time for.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "https://skinoversteel.com",
    siteName: "Skin Over Steel",
    title: "Skin Over Steel",
    description:
      "Evidence-graded men's sexual-health education, private tools, and a transparent provider directory.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Skin Over Steel",
    description:
      "Evidence-graded men's sexual-health education, private tools, and a transparent provider directory.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="field"
      className={`${newsreader.variable} ${plexSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <a href="#main" className="sos-skip">
          Skip to content
        </a>
        <script
          type="application/ld+json"
          // Site-wide Organization + WebSite entity graph. Content is all
          // internal constants; escape `<` defensively per JSON-LD convention.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(siteJsonLd()).replace(/</g, "\\u003c"),
          }}
        />
        <header className="sos-header">
          <Link href="/" className="sos-header__brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.svg" width="28" height="28" alt="" />
            <Wordmark />
          </Link>
          <nav className="sos-header__nav" aria-label="Primary">
            {[
              { href: "/learn", label: "Learn" },
              { href: "/tools", label: "Tools" },
              { href: "/near-me", label: "Near me", prefetch: false },
              { href: "/log", label: "The Log" },
            ].map((l) => (
              <Link key={l.href} href={l.href} prefetch={l.prefetch} className="sos-header__link">
                {l.label}
              </Link>
            ))}
          </nav>
          {/* Hard line 4: the support path is a permanent nav item, never buried. */}
          <a href="/support" className="sos-header__support">
            Get support now
          </a>
        </header>
        <main id="main" className="flex flex-1 flex-col">{children}</main>
        {/* The footer as the steel base: the warm skin ends and the whole
            site rests on the engineered material. Copper is remapped to the
            copper-on-steel tokens inside .sos-foot (see globals.css). */}
        <footer className="sos-foot">
          <div className="sos-foot__in">
            <nav className="sos-foot__nav" aria-label="Footer">
              {[
                { href: "/learn", label: "Learn" },
                { href: "/tools", label: "Tools" },
                { href: "/near-me", label: "Near me" },
                { href: "/directory", label: "Directory" },
                { href: "/log", label: "The Log" },
                { href: "/labs", label: "Lab checklists" },
                { href: "/methodology", label: "How we grade" },
                { href: "/about", label: "About" },
                { href: "/support", label: "Get support now" },
              ].map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  // Footer links are low-intent: don't prefetch a tool page's
                  // client chunk just because the reader reached the bottom.
                  prefetch={false}
                  {...(l.href === "/labs" ? { "data-track": "labs_entry", "data-track-from": "footer" } : {})}
                  className="sos-foot__link"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
            <p className="sos-foot__copy">
              © Skin Over Steel. Education, not medical advice, written to get
              you to a clinician and never around one. We are not a pharmacy and
              we sell nothing. Where we list licensed providers we may earn a
              referral fee, disclosed at the link. A paid relationship never
              changes an evidence grade or a ranking.
            </p>
            <div className="sos-foot__sig">
              <div className="sos-foot__rule"><MorseSOS /></div>
              <p className="sos-foot__tag">The signal, answered.</p>
              <p className="sos-foot__note">What the evidence says. What to ask next.</p>
              <Link className="sos-foot__brand" href="/" aria-label="Skin Over Steel home">
                <svg viewBox="4 4 24 24" aria-hidden="true">
                  <path fill="var(--sos-skin)" d="M12 6h14l-4 4H12v4h8l4 4v4l-4 4H6l4-4h10v-4h-8l-4-4v-4z" />
                </svg>
                Skin Over Steel
              </Link>
            </div>
          </div>
        </footer>
        <Analytics />
        <TrackClicks />
      </body>
    </html>
  );
}
