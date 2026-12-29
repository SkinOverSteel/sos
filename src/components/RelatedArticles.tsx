import { articles } from "@/lib/articles";

const urgent = new Set(["overdose-on-a-night-out", "priapism-clock", "stuck-cock-ring", "after-chemsex", "poppers-and-ed-pills"]);

export function RelatedArticles({ slug }: { slug: string; max?: number }) {
  const current = articles.find(a => a.slug === slug);
  if (!current) return null;
  const next = urgent.has(slug) ? ["/support", "Get support now"]
    : current.cta ? [current.cta.href, current.cta.label]
    : current.section === "Money & value" ? ["/tools/treatment-cost", "Compare a full year of costs"]
    : slug === "read-your-labs" ? ["/labs", "Open the lab checklists"]
    : ["/tools/appointment-sheet", "Prepare your appointment sheet"];
  return <a className="next-reading" href={next[0]}>{next[1]} →</a>;
}
