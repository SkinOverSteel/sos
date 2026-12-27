import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MorseSOS } from "@/components/MorseSOS";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { vaultEnabled } from "@/lib/vault/flags";
import { Prose } from "@/components/Prose";
import { StepHeader } from "@/components/StepHeader";
import { ToolIcon } from "@/components/ToolIcon";
import { SituationMark } from "@/components/graphics/Signals";
import { articleCount, articles } from "@/lib/articles";
import { LIBRARY_CHANGED as updated } from "@/lib/last-modified";
import { ROUTES } from "@/lib/routes";
import { SITE } from "@/lib/site";
import { SITE_CARD } from "@/lib/page-metadata";
import { SOURCES } from "@/lib/sources";
import { liveTools } from "@/lib/tools";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: SITE.name, images: [SITE_CARD] },
};

// Library-wide editorial checks. No clinician has reviewed the entire library.
const reviewDate = new Date(updated).toLocaleDateString("en-US", {
  month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
});
const sourceCount = new Set(articles.flatMap(({ slug }) =>
  (SOURCES[slug] ?? []).map(({ url }) => url.replace(/#.*$/, "").replace(/\/$/, ""))
)).size;
const measureTools = liveTools.filter(({ slug }) =>
  ["erectile-function-score", "free-testosterone", "treatment-cost"].includes(slug)
);

export default function Home() {
  return (
    <div className="sos-paper">
      <a className="urgent-strip" href="/support">
        <span><strong>Get support now →</strong> {ROUTES.find(r => r.href === "/support")?.bestFor}</span>
      </a>
      <section className="sos-home__masthead" aria-labelledby="home-title">
        <div className="sos-home">
          <div className="sos-home__hero">
            <div className="sos-home__intro">
              <p className="sos-kicker">Men&apos;s sexual health · <b>Evidence-graded</b></p>
              <h1 id="home-title" className="sos-home__h1">
                The conversation your urologist doesn&apos;t have time for.
              </h1>
              <Prose>
                Understand changes in your erections, read your lab results and
                compare treatment costs. Then bring better questions to your next
                visit.
              </Prose>
              <div className="sos-home__cta">
                <a href="#home-routes" className="sos-btn sos-btn--primary">
                  Find my starting point <span aria-hidden="true">→</span>
                </a>
                <Link prefetch={false} href="/tools/appointment-sheet" className="sos-btn sos-btn--ghost">
                  Prepare for a visit
                </Link>
              </div>
              <Link href="/methodology" prefetch={false} className="sos-home__trust">
                <span>Reviewed by the editorial desk</span>{" · "}
                <span>Updated <time dateTime={updated}>{reviewDate}</time></span>{" · "}
                <span>{sourceCount} cited sources</span>
              </Link>
            </div>
            <picture>
              <source
                type="image/avif"
                srcSet="/editorial/heart-steel-520.avif 520w, /editorial/heart-steel-800.avif 800w, /editorial/heart-steel-1000.avif 1000w"
                sizes="(max-width: 760px) calc(100vw - 36px), (max-width: 1240px) 42vw, 501px"
              />
              <Image
                className="sos-home__plate"
                src="/editorial/heart-steel.webp"
                alt="Engraved human heart with the branching coronary arteries traced in copper."
                width={1000}
                height={800}
                unoptimized
                fetchPriority="high"
                loading="eager"
              />
            </picture>
          </div>
          <div className="signal-rule"><MorseSOS /></div>
        </div>
      </section>

      <div className="sos-home">
        <section className="sos-home__section" aria-labelledby="home-routes">
          <StepHeader
            id="home-routes"
            step="understand"
            title="Where are you stuck?"
            more={{ href: "/learn", label: `Browse all ${articleCount} in the library →` }}
          >
            Pick the situation closest to yours. Each one opens on the page
            to read first.
          </StepHeader>
          <div className="sos-home__routes">
            {ROUTES.filter(r => r.href !== "/support").map((r) => {
              return (
                <Link
                  prefetch={false}
                  key={r.title}
                  href={r.href}
                  className="sos-home__tile"
                >
                  <SituationMark kind={r.mark} />
                  <h3 className="sos-home__tile-title">{r.title}</h3>
                  <p className="sos-home__tile-body">{r.bestFor}</p>
                  <p className="sos-home__tile-foot">
                    {`Start: ${r.startWith} →`}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        <div className="sos-ruler" aria-hidden="true" />
        <section className="sos-home__section" aria-labelledby="home-tools">
          <StepHeader
            id="home-tools"
            step="measure"
            title="What can you bring to your appointment?"
            more={{ href: "/tools", label: "All tools →" }}
          >
            Check your symptoms, estimate free testosterone or compare costs.
            The tools run in your browser. On a shared device, review what’s
            saved in your <Link prefetch={false} href="/prep-packet">Clinician Prep Packet</Link>.
          </StepHeader>
          {/* The instruments as a table-like rack: icon · name · payoff · arrow,
              aligned on one grid rather than stacked as cards. */}
          <ul className="sos-home__tools">
            {measureTools.map((t) => (
              <li key={t.slug}>
                <Link prefetch={false} href={`/tools/${t.slug}`} className="sos-home__tool">
                  <span className="sos-home__tool-ic">
                    <ToolIcon slug={t.slug} />
                  </span>
                  <span className="sos-home__tool-main">
                    <span className="sos-kicker">{t.kind}</span>
                    <span className="sos-home__tool-name">{t.title}</span>
                    <span className="sos-home__tool-pay">{t.brief ?? t.blurb}</span>
                  </span>
                  <span className="sos-home__tool-arrow" aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="sos-note" style={{ marginTop: "18px" }}>
                        Not tested yet? The{" "}
            <Link prefetch={false} href="/labs" data-track="labs_entry" data-track-from="home">
              lab checklists
            </Link>{" "}
            show which blood tests to ask about.
          </p>
        </section>

        <nav className="sos-home__next" aria-label="Care and tracking">
          <Link prefetch={false} href="/near-me">Find care near you</Link>
          <Link prefetch={false} href="/directory">Compare providers</Link>
          <Link prefetch={false} href="/log">Open the Log</Link>
        </nav>

        {process.env.BUTTONDOWN_API_KEY && !vaultEnabled() ? (
          <div style={{ marginTop: "40px" }}>
            <NewsletterSignup />
          </div>
        ) : null}
        <div style={{ height: "32px" }} />
      </div>
    </div>
  );
}
