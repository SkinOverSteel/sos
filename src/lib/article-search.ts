import type { Article } from "./articles";

export function matchesArticle(article: Article, needle: string) {
  return !needle || [article.title, article.deck, article.summary].some(
    text => text.toLowerCase().includes(needle),
  );
}
