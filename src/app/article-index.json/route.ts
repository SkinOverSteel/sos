import { articles } from "@/lib/articles";
import type { SearchArticle } from "@/lib/article-search";

// One cacheable index for all searches. Queries never leave the browser.
export const dynamic = "force-static";

export function GET() {
  return Response.json(articles.map(({ slug, title, deck, summary, section, grade, afterHoursSeries }): SearchArticle =>
    ({ slug, title, deck, summary, section, grade, afterHoursSeries })));
}
