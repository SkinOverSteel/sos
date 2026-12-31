import { VisitQuestionProvider } from "@/components/VisitQuestion";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import localFont from "next/font/local";
import { SITE } from "@/lib/site";
import { siteJsonLd } from "@/lib/jsonld";
import { PrimaryNav } from "@/components/PrimaryNav";
import { Wordmark } from "@/components/Wordmark";
import "./globals.css";
import "@/assets/brand/graphics.css";
import "./instrument.css";
import "./editorial.css";
import "./surfaces.css";
import "./night.css";
import { SafetyBar } from "@/components/SafetyBar";
import { Footer } from "@/components/Footer";

const newsreader = localFont({
  variable: "--font-newsreader",
  src: [
    { path: "./_fonts/newsreader-normal.woff2", weight: "200 800", style: "normal" },
    { path: "./_fonts/newsreader-italic.woff2", weight: "200 800", style: "italic" },
  ],
  display: "swap",
  preload: true,
  adjustFontFallback: "Times New Roman",
});

const plexSans = localFont({
  variable: "--font-ibm-plex-sans",
  src: [
    { path: "./_fonts/ibm-plex-sans-normal.woff2", weight: "100 700", style: "normal" },
    { path: "./_fonts/ibm-plex-sans-italic.woff2", weight: "100 700", style: "italic" },
  ],
  display: "swap",
  preload: false,
});

// Field page token: colors the mobile browser chrome (address bar) before the
// manifest loads. Matches manifest theme_color/background_color (the field
// theme's Human Signal canvas).
export const viewport: Viewport = {
  themeColor: "#0b0f14",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://skinoversteel.com"),
  title: {
    default: "Skin Over Steel",
    template: "%s | Skin Over Steel",
  },
  description: SITE.description,
  // Per-route pages set openGraph.title / url / description themselves.
  // Keep only site-wide defaults here so child routes are not stuck with the
  // root title and hardcoded homepage url (og:image:alt already resolves
  // per-route via opengraph-image.tsx — title must follow the same path).
  // No canonical or og:url here: a page that forgot its own would claim to be
  // the homepage. seo:check fails on an indexable page without them.
  openGraph: {
    type: "website",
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
      data-theme="dark"
      className={`${newsreader.variable} ${plexSans.variable} h-full antialiased`}
    >
      <body className="night min-h-full flex flex-col">
        <a href="#main" className="sos-skip">
          Skip to content
        </a>
        <SafetyBar />
        <script
          type="application/ld+json"
          // Site-wide Organization + WebSite entity graph. Content is all
          // internal constants; escape `<` defensively per JSON-LD convention.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(siteJsonLd()).replace(/</g, "\\u003c"),
          }}
        />
        <header className="night-head">
          <div className="night-width">
            <Link href="/" prefetch={false} aria-label="Skin Over Steel home">
              <Wordmark size="1rem" style={{gap: "12px"}} />
            </Link>
            <PrimaryNav />
          </div>
        </header>
        <main id="main" className="flex flex-1 flex-col">
          <VisitQuestionProvider>{children}</VisitQuestionProvider>
        </main>
        <Footer />
      </body>
    </html>
  );
}
