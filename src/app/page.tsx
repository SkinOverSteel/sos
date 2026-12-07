import { MaterialSection } from "@/components/graphics/MaterialSection";
import { SituationMark, StageMark } from "@/components/graphics/Signals";
import Link from "next/link";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { STEPS, StepHeader, type StepKey } from "@/components/StepHeader";
import { UtilityPanel } from "@/components/UtilityPanel";
import { ToolIcon } from "@/components/ToolIcon";
import { SignalRail } from "@/components/SignalRail";
import { articles } from "@/lib/articles";
import { ROUTES } from "@/lib/routes";
import { liveTools } from "@/lib/tools";

// The site-wide WebSite + Organization graph is emitted once in the root
// layout (see lib/jsonld.ts → siteJsonLd), so the homepage no longer repeats it.

/**
 * The page is ordered by what people come here to do, heaviest demand first:
 * understand what's happening, measure it, find someone licensed to treat it,
 * then track the protocol. The editorial standard that backs all of it is one
 * link in the rail; it earns trust on the article page, not on the front door.
 */
const SPINE: { key: StepKey; target: string; note: string }[] = [
  { key: "understand", target: "home-routes", note: "Read the page that fits where you're stuck." },
  { key: "measure", target: "home-tools", note: "Turn the worry into a number you can take in." },
  { key: "care", target: "home-care", note: "Someone licensed near you, ranked on trust." },
  { key: "track", target: "home-log", note: "One protocol, baseline to outcome, on a page." },
];

const LOG_PHASES: { name: string; note: string }[] = [
  { name: "Baseline", note: "Your score and labs, before anything changes." },
  { name: "Intervention", note: "The protocol exactly as prescribed." },
  { name: "Weekly check-ins", note: "Two SHIM items and a line on side effects." },
  { name: "Outcome", note: "What changed, on one page for your clinician." },
];

export default function Home() {
  const featuredArticles = articles.filter((a) => a.featured);
  const featured = (featuredArticles.length ? featuredArticles : articles).slice(0, 4);

  return (
    <div className="sos-journal">
      <section className="sos-home__masthead" aria-labelledby="home-title">
        <div className="sos-home">
          <div className="sos-home__hero">
            <div>
              <p className="sos-kicker" style={{ marginBottom: "22px" }}>
                Men&apos;s sexual health · <b>evidence-graded</b>
              </p>
              <h1 id="home-title" className="sos-home__h1">
                The conversation your urologist{" "}
                <em>doesn&apos;t have time for.</em>
              </h1>
              <p
                className="sos-prose"
                style={{ maxWidth: "50ch", margin: "26px 0 0", fontSize: "18px" }}
              >
                Erectile function, testosterone, and the treatments for both,
                explained plainly, with evidence labels and named sources.
                Built to get you to a clinician better informed, never around
                one.
              </p>
              <div className="sos-home__cta">
                <Link href="/learn" className="sos-btn sos-btn--primary">
                  Start where you are
                </Link>
                <Link href="/support" className="sos-btn sos-btn--ghost">
                  Get support now
                </Link>
              </div>
            </div>

            {/* The instrument panel: zip finder, self-check, the Log —
                rendered as the machined steel instrument module. */}
            <div>
              <MaterialSection />
              <UtilityPanel idPrefix="home" headingHidden steel />
            </div>
          </div>

          <div className="sos-ruler" aria-hidden="true" />
          <nav className="sos-home__journey" aria-label="On this page">
            <ol className="sos-home__spine sos-steel sos-steel--reg">
              {SPINE.map(({ key, target, note }) => {
                const { step, verb } = STEPS[key];
                return (
                  <li key={key} className="sos-home__spine-step">
                    <a className="sos-home__spine-link" href={`#${target}`}>
                      <span className="sos-home__spine-n" aria-hidden="true">{step}<StageMark stage={key} /></span>
                      <span className="sos-home__spine-v">{verb}</span>
                      <span className="sos-home__spine-d">{note}</span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </nav>

          {/* The signal rail: what this is, in instrument voice. The editorial
              standard lives here as one link, not as a section. */}
          <SignalRail />
        </div>
      </section>

      <div className="sos-home">
        {/* 01 Understand: the situation routes, then the curated four */}
        <section className="sos-home__section" aria-labelledby="home-routes">
          <StepHeader
            id="home-routes"
            step="understand"
            title="Where are you stuck?"
            more={{ href: "/learn", label: `Browse all ${articles.length} in the library →` }}
          >
            Pick the situation closest to yours. Each one opens on the page
            to read first.
          </StepHeader>
          <div className="sos-home__routes">
            {ROUTES.map((r) => {
              const crisis = r.href === "/support";
              return (
                <Link
                  key={r.title}
                  href={r.href}
                  className={`sos-home__tile${crisis ? " sos-home__tile--alert" : ""}`}
                >
                  <SituationMark kind={r.mark} />
                  <h3 className="sos-home__tile-title">{r.title}</h3>
                  <p className="sos-home__tile-body">{r.bestFor}</p>
                  <p
                    className="sos-home__tile-foot"
                    style={crisis ? { color: "var(--sos-emergency-hot)" } : undefined}
                  >
                    {crisis ? "Get support now →" : `Start: ${r.startWith} →`}
                  </p>
                </Link>
              );
            })}
          </div>

          <div className="sos-home__sub-head">
            <h3 className="sos-h2">Read these first</h3>
          </div>
          <ol className="sos-home__list">
            {featured.map((a) => {
              const hasArtwork = a.slug === "erectile-function-signal";
              return (
                <li key={a.slug} className={hasArtwork ? "sos-home__list-lead" : undefined}>
                  <Link href={`/learn/${a.slug}`} className="sos-home__entry">
                    {hasArtwork && (
                      <svg className="sos-home__entry-image" viewBox="0 0 380 152" width="380" height="152" aria-hidden="true" fill="none" strokeWidth="1.6" strokeLinecap="round">
                        <path d="M16 76h348" stroke="var(--journal-control)" strokeDasharray="2 5" />
                        {[12, 28, 48].map((radius, index) => (
                          <g key={radius} transform={`translate(${64 + index * 120} 76)`} stroke="var(--journal-body)">
                            <circle r={radius} />
                            <circle r={radius - 7.2} />
                            <path d={`M${-radius} 58h${radius * 2}m0 -3v6m${-radius * 2} -6v6`} />
                          </g>
                        ))}
                      </svg>
                    )}
                    <span className="sos-home__entry-body">
                      <span className="sos-home__tile-meta">
                        <span className="sos-kicker">{a.section}</span>
                        <EvidenceBadge grade={a.grade} />
                      </span>
                      <span className="sos-home__entry-title">{a.title}</span>
                      <span className="sos-home__tile-body">{a.deck}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>

        {/* 02 Measure: the instruments */}
        <section className="sos-home__section" aria-labelledby="home-tools">
          <StepHeader
            id="home-tools"
            step="measure"
            title="Turn the worry into a number"
            more={{ href: "/tools", label: "All tools →" }}
          >
            A validated screen, two calculators and a worksheet that run in
            your browser and nowhere else. Each ends in something you can take
            to an appointment.
          </StepHeader>
          {/* The instruments as a table-like rack: icon · name · payoff · arrow,
              aligned on one grid rather than stacked as cards. */}
          <ul className="sos-home__tools">
            {liveTools.map((t) => (
              <li key={t.slug}>
                <Link href={`/tools/${t.slug}`} className="sos-home__tool">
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
            Not sure what to have drawn first?{" "}
            <Link href="/labs" data-track="labs_entry" data-track-from="home">
              The lab checklists
            </Link>{" "}
            list which blood tests belong to which conversation.
          </p>
        </section>

        {/* 03 Find care: near me (the utility) and the directory (the trust standard) */}
        <section className="sos-home__section" aria-labelledby="home-care">
          <StepHeader
            id="home-care"
            step="care"
            title="Someone licensed, near you"
            more={{ href: "/map", label: "See the whole map →" }}
          >
            Clinics, prescribers, and licensed pharmacies from public
            registries, ranked by distance and by published trust criteria.
            Never by who pays.
          </StepHeader>
          <div className="sos-home__care">
            <Link href="/map" className="sos-home__map" aria-label="Open the US map">
              {/* A static render of the national hex map (scripts/build-map-preview.mjs):
                  no shard, no h3 library and no map JavaScript on the front door.
                  A plain <img> for a hand-built SVG keeps the front door JS-free;
                  next/image would add a loader and buy nothing for a vector. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="sos-home__map-img"
                src="/map/us-preview.svg"
                width={900}
                height={468}
                loading="lazy"
                decoding="async"
                alt="Map of the United States, hex by hex, shaded by the density of testosterone clinics, GLP-1 prescribers, licensed compounding pharmacies and strength gyms"
              />
              <span className="sos-home__map-cap">
                <span className="sos-kicker">The map · every US zip</span>
                <span className="sos-home__map-title">Where care is, and where it&apos;s thin</span>
                <span className="sos-note">
                  Hex by hex: testosterone clinics, GLP-1 prescribers, licensed
                  compounding pharmacies, strength gyms.
                </span>
              </span>
            </Link>
            <div className="sos-home__care-side">
              <form action="/near-me" method="get" className="sos-home__tile sos-home__tile--deep" style={{ cursor: "default" }}>
                <span className="sos-kicker">Near me</span>
                <h3 className="sos-home__tile-title">Who treats this near you</h3>
                <p className="sos-home__tile-body" style={{ flex: "none" }}>
                  Sorted by distance. Your ZIP is included in the results URL.
                </p>
                <div className="sos-home__care-form" style={{ marginTop: "6px" }}>
                  <div style={{ flex: "1 1 120px" }}>
                    <label className="sos-label" htmlFor="home-zip-2">
                      Zip code
                    </label>
                    <input
                      id="home-zip-2"
                      name="zip"
                      className="sos-field"
                      inputMode="numeric"
                      pattern="[0-9]{5}"
                      title="A five-digit US zip code"
                      required
                      maxLength={5}
                      placeholder="75201"
                      autoComplete="postal-code"
                    />
                  </div>
                  <button type="submit" className="sos-btn sos-btn--primary" style={{ border: 0, cursor: "pointer" }}>
                    Find
                  </button>
                </div>
              </form>
              <Link href="/directory" className="sos-home__tile">
                <span className="sos-kicker">Directory · licensed only</span>
                <h3 className="sos-home__tile-title">Find a provider</h3>
                <p className="sos-home__tile-body">
                  Labs, telemedicine, and compounding pharmacies, ranked on
                  published trust criteria. Any referral fee is disclosed on
                  the link and never moves a ranking.
                </p>
                <p className="sos-home__tile-foot">See the directory →</p>
              </Link>
            </div>
          </div>
        </section>

        {/* 04 Track: the Log, phase one live and browser-local */}
        <section className="sos-home__log" aria-labelledby="home-log">
          <div>
            <StepHeader id="home-log" step="track" title="One protocol, start to finish" className="sos-home__log-head" />
            <p className="sos-prose" style={{ maxWidth: "50ch", fontSize: "17px" }}>
              Record a baseline, follow the protocol as prescribed, and check
              in once a week with the same two ratings. At the end you have
              one page that shows your clinician what changed. It stays on
              this device unless you export it.
            </p>
            <div className="sos-home__cta" style={{ marginTop: "24px" }}>
              <Link href="/log" className="sos-btn sos-btn--primary">
                Open the Log
              </Link>
            </div>
          </div>
          <ol className="sos-home__log-phases" aria-label="The Log's four phases">
            {LOG_PHASES.map((p, i) => (
              <li key={p.name}>
                <span className="sos-home__index">{String(i + 1).padStart(2, "0")}</span>
                <span className="sos-home__log-name">{p.name}</span>
                <span className="sos-home__log-note">{p.note}</span>
              </li>
            ))}
          </ol>
        </section>

        {process.env.BUTTONDOWN_API_KEY ? (
          <div style={{ marginTop: "40px" }}>
            <NewsletterSignup />
          </div>
        ) : null}
        <div style={{ height: "32px" }} />
      </div>
    </div>
  );
}
