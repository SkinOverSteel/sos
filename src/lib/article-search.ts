import type { Article } from "./articles";

export type SearchArticle = Pick<Article, "slug" | "title" | "deck" | "summary" | "section" | "grade" | "afterHoursSeries">;

export function matchesArticle(article: SearchArticle, needle: string) {
  return !needle || [article.title, article.deck, article.summary].some(
    text => text.toLowerCase().includes(needle),
  );
}
