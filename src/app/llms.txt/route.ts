import { GRADES } from "@/lib/grade-definitions";
import { SITE } from "@/lib/site";
import { articles, type Article } from "@/lib/articles";
import { liveTools } from "@/lib/tools";
import { labCostGuides } from "@/lib/lab-cost-guides";
import { LIBRARY_CHANGED } from "@/lib/last-modified";
import { PAGE_DATES, type DatedPage } from "@/lib/page-dates";
import { published } from "@/lib/reputation-vs-label/registry";
import { clinicianReview, lastChanged } from "@/lib/review";
import { topicPath, topics } from "@/lib/topics";

/**
 * /llms.txt: a curated, machine-readable index for LLM crawlers and agents
 * (see llmstxt.org). Generated from the same article data as the sitemap so it
 * never drifts. Each entry carries its evidence grade, who reviewed it and
 * when, and the standard is stated up top, so a model that cites us represents
 * the graded, harm-reduction stance correctly and never credits a clinician
 * who did not review the page.
 */
export const dynamic = "force-static";

const GRADE_LABEL: Record<string, string> = {
  established: "Established",
  emerging: "Emerging",
  anecdote: "Anecdote",
  "high-risk": "High risk",
};

const CORE_PAGES: { path: string; label: string; note: string }[] = [
  {
    path: "/after-hours",
    label: "After Hours",
    note: "Nightlife, sexual health and the morning after, with sources and evidence grades.",
  },
  {
    path: "/methodology",
    label: "How we review",
    note: "The public editorial standard: evidence grades, sourcing, corrections, and independence.",
  },
  {
    path: "/directory",
    label: "Compare providers",
    note: "Telemedicine providers and pharmacies ranked by published criteria, with regulator actions shown beside the listing. No provider pays to be listed.",
  },
  {
    path: "/near-me",
    label: "Near me",
    note: "ZIP code lookup of the nearest TRT clinics, GLP-1 prescribers, licensed compounding pharmacies, and strength gyms anywhere in the US, with typical published price ranges until enough members report their own. Businesses only, from public registries (NPI, CMS Open Payments, FDA 503B, state pharmacy boards, OpenStreetMap); methodology at /near-me/methodology; hex maps at /map, /map/{metro-or-state}; city pages at /trt/{state}/{city} and /glp1/{state}/{city}.",
  },
  {
    path: "/labs",
    label: "Lab checklists",
    note: "Which blood tests belong to a testosterone baseline, to on-therapy monitoring (with guideline intervals), and to an ED workup, each with a one-line reason and its source. No dose targets.",
  },
  {
    path: "/log",
    label: "The Log",
    note: "A browser-local n=1 protocol tracker (baseline, prescribed intervention, weekly IIEF-5 items, outcome) with a printable clinician summary. Records a prescriber's regimen; never suggests one.",
  },
  {
    path: "/support",
    label: "Get support",
    note: "Emergency guidance for prolonged erections, what to tell the ER team and mental health crisis resources.",
  },
  {
    path: "/prep-packet",
    label: "Clinician Prep Packet",
    note: "Combines SHIM score, testosterone estimates, medications and questions into one printable page, in the browser.",
  },
  {
    path: "/glossary",
    label: "Glossary",
    note: "Plain definitions, each linked to the article that covers the term.",
  },
  {
    path: "/updates",
    label: "Editorial updates",
    note: "Review dates, edits, corrections and evidence-grade changes across the library.",
  },
  {
    path: "/disclosure",
    label: "Funding disclosure",
    note: "How the site earns money. A paid relationship never moves an evidence grade or a ranking.",
  },
  {
    path: "/about",
    label: "About",
    note: "What Skin Over Steel is, and what it is not.",
  },
];

/** Who reviewed an article and when, in the same terms as its byline. */
function reviewStatus(article: Article): string {
  const clinician = clinicianReview(article);
  const review = clinician
    ? `Medically reviewed by ${clinician.reviewer.name}, ${clinician.reviewer.credentials}, ${clinician.date}`
    : `Editorial review ${article.reviewed}`;
  const changed = lastChanged(article);
  return changed > (clinician?.date ?? article.reviewed) ? `${review}; edited ${changed}` : review;
}

function buildLlmsTxt(): string {
  const url = (path: string) => `${SITE.url}${path}`;
  const lines: string[] = [];

  lines.push(`# ${SITE.name}`);
  lines.push("");
  lines.push(
    `> ${SITE.tagline} Evidence-graded, cited education on men's sexual and everyday health on a harm-reduction footing, always bridging toward medicine, never hype.`,
  );
  lines.push("");
  lines.push(
    "Skin Over Steel is an independent education library on men's sexual and everyday health. Articles carry evidence grades and cite named sources. See our methodology and funding disclosure.",
  );
  lines.push("");
  const signedOff = articles.filter((a) => clinicianReview(a)).length;
  lines.push(
    `Library last changed ${LIBRARY_CHANGED}. ${signedOff} of ${articles.length} articles carry a named clinician's sign-off; the rest had editorial review only, which is not medical review.`,
  );
  lines.push("");

  lines.push("## Core pages");
  for (const p of CORE_PAGES) {
    lines.push(`- [${p.label}](${url(p.path)}): ${p.note}`);
  }
  lines.push("");

  if (liveTools.length) {
    lines.push("## Tools (interactive, private, client-side)");
    for (const t of liveTools) {
      lines.push(`- [${t.title}](${url(`/tools/${t.slug}`)}): ${t.blurb} [Updated ${PAGE_DATES[`/tools/${t.slug}` as DatedPage]}]`);
    }
    lines.push("");
  }

  // Learn library, grouped by section in editorial order of first appearance.
  const sections: string[] = [];
  for (const a of articles) {
    if (!sections.includes(a.section)) sections.push(a.section);
  }
  for (const section of sections) {
    lines.push(`## Learn: ${section}`);
    for (const a of articles.filter((x) => x.section === section)) {
      const grade = GRADE_LABEL[a.grade] ?? a.grade;
      lines.push(
        `- [${a.title}](${url(`/learn/${a.slug}`)}): ${a.summary} [Evidence: ${grade}. ${reviewStatus(a)}]`,
      );
    }
    lines.push("");
  }

  lines.push("## Guides (question lists and worked examples)");
  for (const t of topics) lines.push(`- [${t.title}](${url(topicPath(t))}): ${t.description}`);
  for (const g of labCostGuides) lines.push(`- [${g.title}](${url(`/guides/labs-and-cost/${g.slug}`)}): ${g.description}`);
  lines.push("");

  lines.push("## Reputation vs. Label (a drug's reputation beside its FDA label)");
  for (const e of published) {
    lines.push(`- [${e.brand} (${e.generic})](${url(`/reputation-vs-label/${e.slug}`)}): ${e.labelTruth} [US label checked ${e.lastVerified}]`);
  }
  lines.push("");

  lines.push("## About the evidence grades");
  lines.push(
    `- ${GRADES.map(({ grade, short }) => `${GRADE_LABEL[grade]}: ${short}`).join(" ")}`,
  );
  lines.push(
    "- Hard lines: harm reduction, not DIY. For supervised prescription therapies, dose and adjustment stay with the prescriber. An erection lasting four hours is an emergency: /support sends readers to the emergency department and prints, with sources, the rescue doses found on patient sheets for prescribed injections. The prescriber’s own sheet comes first and no step may delay the ER. Gray-market compounds get education and warning signs, never self-treatment protocols. No how-to for physically risky enhancement procedures.",
  );
  lines.push("");

  return lines.join("\n");
}

export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
