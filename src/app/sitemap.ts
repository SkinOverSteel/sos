import { essays, essayPath } from "@/lib/desire";
import { topics, topicPath } from "@/lib/topics";
import { published } from "@/lib/reputation-vs-label/registry";
import type { MetadataRoute } from "next";
import { spotlightChanged } from "./reputation-vs-label/spotlights";
import { SITE, editorialPath } from "@/lib/site";
import { articles } from "@/lib/articles";
import { DIRECTORY_CHANGED, LIBRARY_CHANGED } from "@/lib/last-modified";
import { PAGE_DATES, type DatedPage } from "@/lib/page-dates";
import { lastChanged, latest } from "@/lib/review";
import { reviewers } from "@/lib/reviewers";
import { labCostGuides } from "@/lib/lab-cost-guides";
import { liveTools } from "@/lib/tools";
import { META, METROS, STATES } from "@/lib/nearme";
import { citiesWithPages, cityPath, isSearchable } from "@/lib/nearme-cities";

/**
 * Every entry carries a lastmod a reader could verify: articles from their
 * review and edit dates, other pages from page-dates.ts, map and city pages
 * from the day the registry data was built.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths: { path: string; priority: number; changed: string }[] = [
    { path: "", priority: 1, changed: LIBRARY_CHANGED },
    { path: "/support", priority: 0.8, changed: PAGE_DATES["/support"] },
    { path: "/after-hours", priority: 0.7, changed: latest(PAGE_DATES["/after-hours"], LIBRARY_CHANGED) },
    { path: "/learn", priority: 0.7, changed: LIBRARY_CHANGED },
    { path: "/reputation-vs-label", priority: 0.7, changed: latest(PAGE_DATES["/reputation-vs-label"], ...published.map(spotlightChanged)) },
    ...published.map(entry => ({ path: `/reputation-vs-label/${entry.slug}`, priority: 0.6, changed: spotlightChanged(entry) })),
    { path: "/tools", priority: 0.7, changed: PAGE_DATES["/tools"] },
    { path: "/log", priority: 0.7, changed: PAGE_DATES["/log"] },
    { path: "/prep-packet", priority: 0.5, changed: PAGE_DATES["/prep-packet"] },
    ...topics.map(t => ({ path: topicPath(t), priority: 0.6, changed: PAGE_DATES["/guides"] })),
    ...labCostGuides.map(g => ({ path: `/guides/labs-and-cost/${g.slug}`, priority: 0.5, changed: PAGE_DATES["/guides/labs-and-cost"] })),
    { path: "/labs", priority: 0.7, changed: PAGE_DATES["/labs"] },
    ...essays.map(({slug}) => ({ path: essayPath(slug), priority: 0.6, changed: PAGE_DATES[essayPath(slug) as DatedPage] })),
    { path: "/cost-of-care", priority: 0.7, changed: PAGE_DATES["/cost-of-care"] },
    { path: "/second-bill", priority: 0.6, changed: PAGE_DATES["/second-bill"] },
    { path: "/lab-bill", priority: 0.6, changed: PAGE_DATES["/lab-bill"] },
    { path: "/prescription-price-gap", priority: 0.6, changed: PAGE_DATES["/prescription-price-gap"] },
    { path: "/healthcare-navigation", priority: 0.6, changed: PAGE_DATES["/healthcare-navigation"] },
    { path: "/directory", priority: 0.7, changed: DIRECTORY_CHANGED },
    { path: "/near-me", priority: 0.8, changed: latest(PAGE_DATES["/near-me"], META.built) },
    // /map soft-canonicals to /near-me; keep rankings and region pages.
    { path: "/map/rankings", priority: 0.7, changed: META.built },
    ...(["/near-me/methodology", "/about", "/series", "/glossary", "/authors", "/accessibility", "/disclosure"] as const)
      .map(path => ({ path, priority: 0.5, changed: PAGE_DATES[path] })),
    { path: "/methodology", priority: 0.6, changed: PAGE_DATES["/methodology"] },
    { path: "/updates", priority: 0.5, changed: LIBRARY_CHANGED },
    { path: editorialPath, priority: 0.5, changed: PAGE_DATES["/authors"] },
    ...reviewers.map(r => ({ path: `/authors/${r.slug}`, priority: 0.5, changed: latest(PAGE_DATES["/authors"], r.licenseChecked) })),
    { path: "/privacy", priority: 0.3, changed: PAGE_DATES["/privacy"] },
  ];

  const staticEntries = staticPaths.map(({ path, priority, changed }) => ({
    url: `${SITE.url}${path}`,
    lastModified: new Date(changed),
    changeFrequency: "monthly" as const,
    priority,
  }));

  const articleEntries = articles.map((a) => ({
    url: `${SITE.url}/learn/${a.slug}`,
    lastModified: new Date(lastChanged(a)),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const toolEntries = liveTools.map((t) => ({
    url: `${SITE.url}/tools/${t.slug}`,
    lastModified: new Date(PAGE_DATES[`/tools/${t.slug}` as DatedPage]),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const regionEntries = [...METROS.map((m) => m.slug), ...STATES.map((s) => s.slug)].map((slug) => ({
    url: `${SITE.url}/map/${slug}`,
    lastModified: new Date(META.built),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const cityEntries = (["trt", "glp1"] as const).flatMap((kind) =>
    citiesWithPages(kind).filter((c) => isSearchable(kind, c)).map((c) => ({
      url: `${SITE.url}${cityPath(kind, c)}`,
      lastModified: new Date(META.built),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  );

  return [...staticEntries, ...articleEntries, ...toolEntries, ...regionEntries, ...cityEntries];
}
