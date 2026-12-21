import type { Metadata, Viewport } from "next";
import Link from "next/link";
import localFont from "next/font/local";
import { TrackClicks } from "@/components/TrackClicks";
import { siteJsonLd } from "@/lib/jsonld";
import { StageMark } from "@/components/graphics/Signals";
import { ArticleSearch } from "@/components/ArticleSearch";
import { PrimaryNav } from "@/components/PrimaryNav";
import { Wordmark } from "@/components/Wordmark";
import { MorseSOS } from "@/components/MorseSOS";
import "./globals.css";
import "@/assets/brand/graphics.css";
import "./instrument.css";
import "./editorial.css";
import "./surfaces.css";
import { GradeKey } from "@/components/GradeKey";
import { Rule } from "@/components/Surfaces";
import { ThemeToggle } from "@/components/ThemeToggle";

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
// theme's Human Signal canvas).
export const viewport: Viewport = {
  themeColor: "#090a0c",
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
  // Per-route pages set openGraph.title / url / description themselves.
  // Keep only site-wide defaults here so child routes are not stuck with the
  // root title and hardcoded homepage url (og:image:alt already resolves
  // per-route via opengraph-image.tsx — title must follow the same path).
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Skin Over Steel",
  },
  twitter: {
    card: "summary_large_image",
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
      data-theme="light" suppressHydrationWarning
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
            <span className="morse-o" aria-hidden="true" />
            <Wordmark />
          </Link>
          <PrimaryNav />
          <ArticleSearch />
          {/* Hard line 4: the support path is a permanent nav item, never buried. */}
          <a href="/support" className="sos-header__support">
            <StageMark stage="urgent" />
            Get support now
          </a>
        </header>
        <main id="main" className="flex flex-1 flex-col">{children}</main>
        <footer className="sos-foot">
          <div className="sos-foot__in">
            <div className="sos-foot__identity">
              <Link className="sos-foot__brand" href="/" prefetch={false} aria-label="Skin Over Steel home">
                <Wordmark />
              </Link>
              <MorseSOS />
              <p className="sos-foot__tag">The signal, <em>answered.</em></p>
            </div>
            <div className="standard">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <a className="sos-header__support" href="/support">Get support now</a>
                <ThemeToggle />
              </div>
              <Rule />
              <GradeKey />
              <h2 id="standard-title">The standard</h2>
              <nav aria-labelledby="standard-title" className="sos-foot__nav">
                {[["methodology","Methodology"],["labs","Lab checklists"],["prep-packet","Prep packet"],
                  ["authors","Authors"],["corrections","Corrections"],["disclosure","Disclosure"],
                  ["accessibility","Accessibility"]].map(([path,label]) =>
                  <Link className="sos-foot__link" prefetch={false} key={path} href={"/"+path}
                    {...(path === "labs" ? { "data-track": "labs_entry", "data-track-from": "footer" } : {})}>{label}</Link>)}
              </nav>
            </div>
            <nav className="sos-foot__nav" aria-label="Footer">
              {[
                { href: "/learn", label: "Learn" },
                { href: "/reputation-vs-label", label: "Reputation vs. Label" },
                { href: "/tools", label: "Tools" },
                { href: "/near-me", label: "Near me" },
                { href: "/log", label: "The Log" },
                { href: "/directory", label: "Directory" },
                { href: "/series", label: "Series" },
                { href: "/glossary", label: "Glossary" },
                { href: "/about", label: "About" },
                { href: "/privacy", label: "Privacy" },
                { href: "/updates", label: "Updates" },
              ].map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  // Footer links are low-intent: don't prefetch a tool page's
                  // client chunk just because the reader reached the bottom.
                  prefetch={false}
                  className="sos-foot__link"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
            <div className="sos-foot__closing">
              <p className="sos-foot__copy">
                <strong>© {new Date().getUTCFullYear()} Skin Over Steel.</strong>{" "}
                Education only. Not medical advice.{" "}
                <Link href="/disclosure">Fees never move a grade or a rank — how this works</Link>
              </p>
            </div>
          </div>
        </footer>
        <TrackClicks />
      </body>
    </html>
  );
}
