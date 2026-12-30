import { topics, topicPath } from "@/lib/topics";
import { published } from "@/lib/reputation-vs-label/registry";
import { moments } from "@/lib/moments";
import { articles } from "@/lib/articles";
import { liveTools } from "@/lib/tools";
import { labCostGuides } from "@/lib/lab-cost-guides";
import { LAB_PANELS } from "@/lib/labs";
import type { SearchArticle, SearchResource } from "@/lib/article-search";

export const dynamic = "force-static";

const aliases: Record<string, string> = {
  "shim": "SHIM IIEF 5 erection score ED self check questionnaire printable PDF",
  "free-testosterone": "free testosterone calculator SHBG",
  "treatment-cost": "TRT cost calculator treatment ED viagra sildenafil cialis tadalafil",
  "appointment-sheet": "visit prep questions",
};

export function GET() {
  const library = articles.map(({ slug, title, deck, summary, section, grade, afterHoursSeries }): SearchArticle => {
    const { title: headline, query, deck: description } = moments[slug];
    return { slug, title, deck, summary, section, grade, afterHoursSeries,
      moment: { title: headline, query, deck: description } };
  });
  const resources: SearchResource[] = [
    ...published.map(({slug, brand, generic, labelTruth}): SearchResource => ({
      href: "/reputation-vs-label/" + slug, title: brand + " · " + generic,
      deck: labelTruth, section: "Medication", keywords: "label",
    })),
    ...liveTools.map(({slug, title, blurb}): SearchResource => ({
      href: "/tools/" + slug, title, deck: blurb, keywords: aliases[slug], section: "Tool",
    })),
    ...topics.map((t): SearchResource => ({
      href: topicPath(t), title: t.title, deck: t.description, section: "Topic",
      keywords: [t.question, ...t.prompts].join(" "),
    })),
    ...labCostGuides.map(({slug, title, description}): SearchResource => ({
      href: "/guides/labs-and-cost/" + slug, title, deck: description, section: "Guide",
    })),
    ...LAB_PANELS.map(({id, title, lede}): SearchResource => ({
      href: "/labs#" + id, title, deck: lede, section: "Checklist", keywords: "lab checklist " + (id === "baseline" ? "low testosterone before TRT" :
        id === "ed-workup" ? "ED" : "monitoring during TRT"),
    })),
  ];
  return Response.json([...library, ...resources]);
}
