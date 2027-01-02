import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { ListingReport } from "@/components/nearme/SubmitReport";
import { HexMap } from "@/components/nearme/HexMapLazy";
import { SITE } from "@/lib/site";
import {
  CITY_LIST_PAGE_SIZE,
  KIND_LABELS,
  META,
  PUBLISHED_PRICE,
  confidenceLabel,
  cityListPageCount,
  cityListPageHref,
  citySpecificFaq,
  densityBandLabel,
  displayListingAddress,
  displayListingName,
  groupPoisByOrg,
  groupSpecialtyOnlyByZip,
  honestListingCount,
  cityListingDescription,
  isSpecialtyOnlyName,
  sliceCityListPage,
  locationLabel,
  metroBySlug,
  metroFor,
  normalizeListingAddress,
  normalizeListingName,
  priceLabel,
  sourceLabel,
  stateByCode,
  titleCase,
  type Kind,
  type NormalizationChange,
} from "@/lib/nearme";
import { cityBySlug, citiesToLink, citiesToPrerender, isSearchable, nationalMedianCityMii } from "@/lib/nearme-cities";
import { poisInCity } from "@/lib/nearme-server";
import { Prose } from "@/components/Prose";
import { ListingNotice } from "@/components/nearme/ListingNotice";

/**
 * Programmatic city pages (/trt/{state}/{city}, /glp1/{state}/{city}).
 * Generated from the dataset only for cities above the listing threshold set
 * in the ETL (thin pages hurt). Each is a plain, honest list: name, address,
 * source, confidence, price context, with the same "not a referral" footing
 * as /near-me and a bridge to the relevant evidence-graded article.
 */

type PageKind = "trt" | "glp1";

const COPY: Record<PageKind, { noun: string; article: { href: string; title: string }; intro: (city: string, st: string) => string; faq: { q: string; a: string }[] }> = {
  trt: {
    noun: "testosterone therapy",
    article: { href: "/learn/testosterone-therapy", title: "Testosterone therapy: what the evidence says" },
    intro: (c, st) =>
      `Clinics and practices in ${c}, ${st} whose NPI registry record is endocrinology, urology, preventive medicine, or a generalist listing that names hormones or testosterone. A listing means the registry says so, not that we checked the medicine.`,
    faq: [
      { q: "Does a listing mean the clinic is good?", a: "No. It means a public registry lists the business under a relevant specialty, or its name says it treats hormones. Quality, pricing and whether they run proper workups (labs twice, morning, before any prescription) is what the member reports and the evidence-graded articles are for." },
      { q: "What should a legitimate program do first?", a: "Two morning total-testosterone draws, SHBG, LH/FSH, hematocrit, PSA where indicated, and a conversation about fertility before any prescription. A clinic that prescribes on one afternoon draw is a warning sign." },
    ],
  },
  glp1: {
    noun: "GLP-1 prescribing",
    article: { href: "/learn/what-it-costs", title: "What it costs, and how to get real value" },
    intro: (c, st) =>
      `Practices in ${c}, ${st} with an obesity-medicine NPI listing, a name that says medical weight loss, or a CMS Open Payments record tied to a GLP-1 product from Novo Nordisk or Eli Lilly. A payment record is a proxy for prescribing, not a judgment about the practice.`,
    faq: [
      { q: "Why use Open Payments as a signal?", a: "It is the only public, business-level record of which practices have a relationship with the GLP-1 manufacturers. It is published by CMS under the Sunshine Act. We export the practice address only, never the recipient’s name or the dollar amounts." },
      { q: "Compounded semaglutide: is it legal?", a: "Compounding is allowed only while the FDA lists a shortage or for a documented patient-specific need, and only from a pharmacy licensed in your state (503A) or registered with the FDA (503B). Rules differ by state; our pharmacy layer asserts licensure only, never the legality of a particular prescription. A vial from a website with no pharmacy license is not a pharmacy product." },
    ],
  },
};

/**
 * Params prerendered at build time — the busiest cities per kind only (see
 * citiesToPrerender). The rest of the eligible cities render on first request
 * via `dynamicParams = true` on the route, which keeps the long tail out of the
 * deployment's build output without 404ing them.
 */
export function cityStaticParams(kind: PageKind) {
  return citiesToPrerender(kind).map((c) => ({ state: c.state.toLowerCase(), city: c.slug }));
}

export async function cityMetadata(kind: PageKind, state: string, slug: string, page = 1): Promise<Metadata> {
  const c = cityBySlug(state, slug);
  if (!c || !c.pages.includes(kind)) return {};
  const label = kind === "trt" ? "TRT clinics" : "GLP-1 care";
  const pageBit = page > 1 ? ` · page ${page}` : "";
  const meta: Metadata = {
    title: `${label} in ${c.city}, ${c.state}${pageBit}`,
    description: cityListingDescription({ label, city: c.city, state: c.state, mii: c.mii, medianMii: nationalMedianCityMii(), page }),
  };
  // Canonical belongs on page 1 only. Later pages must not inherit the root
  // layout's homepage canonical, and must not claim to be the city URL.
  meta.alternates = page <= 1
    ? { canonical: `/${kind}/${state.toLowerCase()}/${slug}` }
    : { canonical: null };
  // Applies to every list page of the city. Links are still followed.
  if (!isSearchable(kind, c)) meta.robots = { index: false, follow: true };
  return meta;
}

export async function CityPage({ kind, state, slug, page = 1 }: { kind: PageKind; state: string; slug: string; page?: number }) {
  const c = cityBySlug(state, slug);
  if (!c || !c.pages.includes(kind)) notFound();
  const st = c.state;
  const stateName = stateByCode(st)?.name ?? st;
  const all = await poisInCity(c, kind).catch(() => null);
  if (!all) {
    console.error("[near-me] Registry file unavailable or inconsistent for", st, slug, kind);
    return <article className="sos-container my-10">
      <h1 className="sos-h1">{KIND_LABELS[kind]} in {c.city}, {st}</h1>
      <p className="my-6" role="alert">We couldn’t load the listings for this city. Try again or search by ZIP code.</p>
      <div className="flex flex-wrap gap-3">
        <a className="sos-btn sos-btn--primary" href={cityListPageHref(`/${kind}/${st.toLowerCase()}/${slug}`, page)}>Retry listings</a>
        <Link prefetch={false} className="sos-btn sos-btn--ghost" href="/near-me#nm-zip">Search by ZIP code</Link>
      </div>
    </article>;
  }
  const namedRows = all.filter((p) => !isSpecialtyOnlyName(p.n));
  const list = groupPoisByOrg(namedRows);
  const pageCount = cityListPageCount(list.length);
  if (page < 1 || page > pageCount) notFound();
  const pageRows = sliceCityListPage(list, page);
  const pageStart = (page - 1) * CITY_LIST_PAGE_SIZE;
  const generic = all.filter((p) => isSpecialtyOnlyName(p.n));
  const specialtyGroups = groupSpecialtyOnlyByZip(generic);
  const copy = COPY[kind];
  const faq = [
    ...citySpecificFaq({
      kind,
      city: c.city,
      state: st,
      mii: c.mii,
      medianMii: nationalMedianCityMii(),
      pois: all,
    }),
    ...copy.faq,
  ];
  const pub = PUBLISHED_PRICE[kind];
  const anchor = all.find((p) => p.t.includes("geocoded")) ?? all[0];
  const metro = anchor ? metroFor(anchor.lat, anchor.lon) ?? (anchor.m ? metroBySlug(anchor.m) : undefined) : undefined;
  const other: Kind[] = kind === "trt" ? ["glp1", "pharmacy", "gym"] : ["trt", "pharmacy", "gym"];
  const href = `/${kind}/${st.toLowerCase()}/${slug}`;
  const normalized: NormalizationChange[] = [];
  for (const p of all) {
    normalized.push(...normalizeListingName(p.n).changes, ...normalizeListingAddress(p.a).changes);
  }
  if (normalized.length) {
    console.info(
      `[near-me] normalized ${normalized.length} source artifact${normalized.length === 1 ? "" : "s"} on ${href}:`,
      normalized.map((c) => `${c.field}: ${c.before} → ${c.after} (${c.reason})`).join(" | "),
    );
  }

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: `${KIND_LABELS[kind]} in ${c.city}, ${st}`,
      url: `${SITE.url}${href}`,
      numberOfItems: list.length,
      itemListElement: pageRows.map((g, i) => ({
        "@type": "ListItem",
        position: pageStart + i + 1,
        item: {
          "@type": "MedicalBusiness",
          name: displayListingName(g.primary.n),
          address: {
            "@type": "PostalAddress",
            streetAddress: displayListingAddress(g.primary.a),
            addressLocality: g.primary.c,
            addressRegion: g.primary.st,
            postalCode: g.primary.z,
          },
        },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
        { "@type": "ListItem", position: 2, name: "Near me", item: `${SITE.url}/near-me` },
        { "@type": "ListItem", position: 3, name: stateName, item: `${SITE.url}/map/${st.toLowerCase()}` },
        { "@type": "ListItem", position: 4, name: `${KIND_LABELS[kind]} in ${c.city}` },
      ],
    },
  ];

  return (
    <div className="sos-container" style={{ maxWidth: 880 }}>
      {jsonLd.map((d, i) => (
        <JsonLd key={i} data={d} />
      ))}
      <nav aria-label="Breadcrumb" className="sos-note" style={{ marginBottom: 14 }}>
        <Link href="/" style={{ color: "var(--sos-text-md)" }}>Home</Link> › <Link href="/near-me" style={{ color: "var(--sos-text-md)" }}>Near me</Link> ›{" "}
        <Link href={`/map/${st.toLowerCase()}`} style={{ color: "var(--sos-text-md)" }}>{stateName}</Link> › {c.city}
      </nav>
      <h1 className="sos-h1" style={{ marginBottom: 18 }}>{KIND_LABELS[kind]} in {c.city}</h1>
      <Prose size="base" style={{ marginBottom: 22, maxWidth: "64ch" }}>{copy.intro(c.city, st)}</Prose>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 26 }}>
        <Link href={copy.article.href} className="sos-btn sos-btn--ghost">Read the evidence first</Link>
        <Link prefetch={false} href="/near-me#nm-zip" className="sos-btn sos-btn--ghost">Search by your ZIP code</Link>
      </div>

      {anchor && (
        <figure style={{ margin: "0 0 22px" }}>
          {/* Slot matches the lazy placeholder (min-height 320) so the map
              chunk can swap in without shifting the list. 318px of SVG plus
              the frame border lands on that 320px cap. */}
          <div style={{ height: 320, maxHeight: 320, overflow: "hidden" }}>
            <HexMap
              region={metro ? `metros/${metro.slug}` : `states/${st.toLowerCase()}`}
              resolutions={metro ? [7, 8, 9] : [6, 7]}
              bbox={metro ? metro.bbox : { south: anchor.lat - 1.5, north: anchor.lat + 1.5, west: anchor.lon - 2, east: anchor.lon + 2 }}
              height={318}
              initialZoom={1}
              showReadout={false}
              national={!metro}
            />
          </div>
          <figcaption className="sos-note" style={{ marginTop: 8 }}>
            <Link href={metro ? `/map/${metro.slug}` : `/map/${st.toLowerCase()}`}>See the {metro ? metro.name : stateName} map</Link>
          </figcaption>
        </figure>
      )}

      <section className="sos-frame" aria-label="City summary" style={{ margin: "22px 0 12px", padding: "12px 16px" }}>
        <p className="sos-note" style={{ margin: 0 }}>{honestListingCount(list.length, generic.length)}</p>
        <p className="sos-note" style={{ margin: "6px 0 0" }}>
          published price range ${pub.low}–${pub.high}{pub.unit} (<Link href={pub.href}>source</Link>)
        </p>
        <p className="sos-note" style={{ margin: "6px 0 0" }}>{densityBandLabel(c.mii)}</p>
        <p className="sos-note" style={{ margin: "6px 0 0" }}>Registry dataset dated <time dateTime={META.built}>{META.built}</time>. Confirm current services and fees directly.</p>
      </section>
      <p className="sos-note" style={{ margin: "0 0 12px" }}>
        The published range is general background. A listing shows its own range once three members have reported a price.
      </p>

      <aside className="city-call" aria-label="Before booking">
        <h2 className="sos-kicker">Before booking in {c.city}</h2>
        <p>Ask whether this location offers {kind === "trt" ? "testosterone evaluations" : "GLP-1 consultations"}, accepts new patients and includes labs in the written quote.</p>
        <Link prefetch={false} href={kind === "trt" ? "/guides/trt-costs" : "/guides/glp-1-sexual-health"}>
          {kind === "trt" ? "Compare TRT costs and alternatives" : "GLP-1 and sexual health"}&nbsp;→
        </Link>
        <Link prefetch={false} href="/guides/finding-care">Check a clinician’s credentials&nbsp;→</Link>
      </aside>

      <ListingNotice />

      {/* ul, not ol: the mono ordinal span is the only counter. An <ol> still
          exposes a native list marker (and UA padding) whenever list-style
          fails to apply — the "001. 01" double counter. */}
      <ul className="sos-entries">
        {pageRows.map((g, i) => {
          const p = g.primary;
          const multi = g.locations.length > 1;
          return (
            <li key={g.key} className="sos-row" style={{ display: "grid", gridTemplateColumns: "28px minmax(0, 1fr)", gap: 10, overflowWrap: "anywhere" }}>
              <span style={{ fontFamily: "var(--sos-mono)", fontSize: 12, color: "var(--sos-text-lo)", paddingTop: 2 }}>{String(pageStart + i + 1).padStart(2, "0")}</span>
              <div>
                <p className="sos-entry__name" style={{ margin: 0 }}>
                  {displayListingName(p.n)}
                  {multi ? (
                    <span className="sos-note" style={{ marginLeft: 8, fontWeight: 400 }}>
                      {g.locations.length} locations
                    </span>
                  ) : null}
                </p>
                {g.locations.map((loc) => {
                  const tip = locationLabel(loc);
                  const price = priceLabel(loc);
                  return (
                    <div key={loc.id}>
                      <p className="sos-note" style={{ margin: "2px 0 0" }}>
                        {[loc.a && displayListingAddress(loc.a), loc.z].filter(Boolean).join(" · ")}
                        {tip ? ` · ${tip}` : ""} · {sourceLabel(loc.s)} · {confidenceLabel(loc.cf)}
                        {price.member ? ` · members report ${price.text}` : null}
                      </p>
                      <ListingReport poi={{id:loc.id, n:loc.n, c:loc.c, z:loc.z, k:loc.k}} />
                    </div>
                  );
                })}
              </div>
            </li>
          );
        })}
      </ul>

      {pageCount > 1 && (
        <nav aria-label="Listing pages" className="sos-note" style={{ marginTop: 16, display: "flex", flexWrap: "wrap", gap: "6px 12px" }}>
          {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) =>
            n === page ? (
              <span key={n} aria-current="page">{n}</span>
            ) : (
              <Link key={n} href={cityListPageHref(href, n)}>{n}</Link>
            ),
          )}
        </nav>
      )}

      {page === 1 && generic.length > 0 && (
        <details className="sos-frame" style={{ marginTop: 14, padding: "12px 16px" }}>
          <summary className="sos-note" style={{ cursor: "pointer", color: "var(--sos-text-md)" }}>
            {generic.length} specialty-only {generic.length === 1 ? "practice" : "practices"} in {specialtyGroups.length} specialty + ZIP code {specialtyGroups.length === 1 ? "group" : "groups"}: individual NPI records with no business name on file, shown by specialty and address only
          </summary>
          {specialtyGroups.map((g) => (
            <div key={g.key} style={{ marginTop: 12 }}>
              <p className="sos-note" style={{ margin: 0, color: "var(--sos-text-md)" }}>
                {titleCase(g.specialty)}
                {g.zip ? ` · ${g.zip}` : ""}
                {" · "}
                {g.rows.length}
              </p>
              <ul className="sos-note" style={{ listStyle: "none", margin: "6px 0 0", padding: 0, display: "grid", gap: 4 }}>
                {g.rows.map((p) => (
                  <li key={p.id}>{displayListingName(p.n)} · {[p.a && displayListingAddress(p.a), p.z].filter(Boolean).join(" · ")} · {confidenceLabel(p.cf)}</li>
                ))}
              </ul>
            </div>
          ))}
        </details>
      )}

      <section style={{ marginTop: 36 }}>
        <h2 className="sos-h2" style={{ marginBottom: 12 }}>Also in {c.city}</h2>
        <p className="sos-note">
          {other.map((k) => `${KIND_LABELS[k]}: ${c.counts[k] ?? 0}`).join(" · ")}.
          {!anchor && (
            <>
              {" "}
              <Link href={metro ? `/map/${metro.slug}` : `/map/${st.toLowerCase()}`}>See the {metro ? metro.name : stateName} map</Link>.
            </>
          )}
        </p>
      </section>

      <section style={{ marginTop: 36 }}>
        <h2 className="sos-h2" style={{ marginBottom: 12 }}>Questions</h2>
        {faq.map((f) => (
          <details key={f.q} className="sos-card" style={{ padding: "12px 16px", marginBottom: 8 }}>
            <summary style={{ fontFamily: "var(--sos-serif)", fontSize: 16.5, color: "var(--sos-text-hi)", cursor: "pointer" }}>{f.q}</summary>
            <Prose size="base" style={{ marginTop: 10 }}>{f.a}</Prose>
          </details>
        ))}
      </section>

      <section style={{ marginTop: 36 }}>
        <h2 className="sos-h2" style={{ marginBottom: 12 }}>Other cities in {stateName}</h2>
        <p className="sos-note" style={{ display: "flex", flexWrap: "wrap", gap: "6px 14px" }}>
          {citiesToLink(kind, st).filter((x) => x.slug !== slug).slice(0, 24).map((x) => (
            <Link key={x.slug} href={`/${kind}/${st.toLowerCase()}/${x.slug}`}>{x.city}</Link>
          ))}
        </p>
      </section>

      <p className="sos-note" style={{ marginTop: 36 }}>
        Use Correct listing at the affected address to report an error or closure.{" "}
        <Link prefetch={false} href="/near-me/methodology">How we build this list</Link>.
      </p>
    </div>
  );
}
