import { topics, topicPath } from "@/lib/topics";
import { published } from "@/lib/reputation-vs-label/registry";
import type { MetadataRoute } from "next";
import { SITE, editorialPath } from "@/lib/site";
import { articles } from "@/lib/articles";
import { lastChanged } from "@/lib/review";
import { reviewers } from "@/lib/reviewers";
import { labCostGuides } from "@/lib/lab-cost-guides";
import { liveTools } from "@/lib/tools";
import { METROS, STATES } from "@/lib/nearme";
import { citiesWithPages } from "@/lib/nearme-cities";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths: { path: string; priority: number }[] = [
    { path: "", priority: 1 },
    { path: "/support", priority: 0.8 },
    { path: "/learn", priority: 0.7 },
    { path: "/reputation-vs-label", priority: 0.7 },
    ...published.map(({ slug }) => ({ path: `/reputation-vs-label/${slug}`, priority: 0.6 })),
    { path: "/tools", priority: 0.7 },
    { path: "/log", priority: 0.7 },
    ...topics.map(t => ({ path: topicPath(t), priority: 0.6 })),
    ...labCostGuides.map(g => ({ path: `/guides/labs-and-cost/${g.slug}`, priority: 0.5 })),
    { path: "/labs", priority: 0.7 },
    { path: "/directory", priority: 0.7 },
    { path: "/near-me", priority: 0.8 },
    // /map soft-canonicals to /near-me; keep rankings and region pages.
    { path: "/map/rankings", priority: 0.7 },
    { path: "/near-me/methodology", priority: 0.5 },
    { path: "/methodology", priority: 0.6 },
    { path: "/about", priority: 0.5 },
    ...["series","glossary","updates","authors","accessibility"].map(name => ({path: "/"+name, priority: 0.5})),
    { path: editorialPath, priority: 0.5 },
    ...reviewers.map(r => ({ path: `/authors/${r.slug}`, priority: 0.5 })),
    { path: "/disclosure", priority: 0.5 },
    { path: "/privacy", priority: 0.3 },
  ];

  const staticEntries = staticPaths.map(({ path, priority }) => ({
    url: `${SITE.url}${path}`,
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
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const regionEntries = [...METROS.map((m) => m.slug), ...STATES.map((s) => s.slug)].map((slug) => ({
    url: `${SITE.url}/map/${slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const cityEntries = (["trt", "glp1"] as const).flatMap((kind) =>
    citiesWithPages(kind).map((c) => ({
      url: `${SITE.url}/${kind}/${c.state.toLowerCase()}/${c.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  );

  return [...staticEntries, ...articleEntries, ...toolEntries, ...regionEntries, ...cityEntries];
}
