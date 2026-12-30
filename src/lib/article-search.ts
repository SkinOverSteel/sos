import type { Article } from "./articles";
import type { Moment } from "./moments";

export type SearchArticle = Pick<Article, "slug" | "title" | "deck" | "summary" | "section" | "grade" | "afterHoursSeries"> & {
  moment?: Pick<Moment, "title" | "query" | "deck">;
};
export type SearchResource = {
  href: string;
  title: string;
  deck: string;
  section: "Tool" | "Checklist" | "Guide" | "Topic" | "Medication";
  keywords?: string;
};
export type SearchItem = SearchArticle | SearchResource;

export function category(item: SearchItem) {
  if ("slug" in item) return "Articles";
  if (item.section === "Medication") return "Medications";
  if (item.section === "Tool") return "Tools";
  return "Guides";
}

export const destination = (item: SearchItem) =>
  "href" in item ? item.href : "/learn/" + item.slug;

// Apply the same vocabulary on both sides. In particular ED must never
// match the last two letters of an unrelated word.
function terms(value: string) {
  return value.toLowerCase()
    .replace(/\b(\d{1,2})\s*([ap])\.?\s*m\b/g, "$1$2m")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\berectile (dysfunction|function)\b/g, "ed")
    .replace(/\btestosterone replacement( therapy)?\b/g, "trt")
    .replace(/\btestosterone therapy\b/g, "trt")
    .replace(/\b(sex hormone binding globulin)\b/g, "shbg")
    .replace(/\b(iief 5|iief5)\b/g, "shim")
    .replace(/\b(low|free|total) t\b/g, "$1 testosterone")
    .replace(/\b(blood ?work|blood tests?|lab tests?|labs?|blood panels?)\b/g, "lab")
    .replace(/\b(glp 1|glp1)\b/g, "glp1")
    .replace(/\b(costs?|prices?|pricing|how much)\b/g, "cost")
    .replace(/\b(estimate|estimator|calculate)\b/g, "calculator")
    .replace(/\b(checklists|calculators|guides|scores|medications)\b/g, word => word.slice(0,-1))
    .replace(/\b(what|how|is|are|a|an|the|of|do|does|i|to|need|for|my)\b/g, " ")
    .split(/\s+/).filter(Boolean);
}

// For broad questions lead with the introductory reading or checklist.
const startingPoints = new Map([
  ["ed", "/learn/erectile-function-signal"],
  ["lab", "/labs#baseline"],
  ["testosterone", "/guides/testosterone-testing"],
  ["low testosterone", "/learn/testosterone-therapy"],
  ["free testosterone", "/tools/free-testosterone"],
  ["trt", "/learn/testosterone-therapy"],
  ["shim", "/tools/shim"],
]);

// Reuse only the published vocabulary, never a visitor's search terms.
const vocabulary = new WeakMap<SearchItem, { title: string[]; headlines: string[]; keywords: string[]; body: string[] }>();

function indexedTerms(item: SearchItem) {
  const cached = vocabulary.get(item);
  if (cached) return cached;
  const moment = "slug" in item ? item.moment : undefined;
  const labels = moment ? [item.title, moment.title, moment.query] : [item.title];
  const fieldsByTitle = labels.map(terms);
  const title = fieldsByTitle.flat();
  const headlines = fieldsByTitle.map(words => [...new Set(words)].join(" "));
  const keywords = terms("keywords" in item ? item.keywords ?? "" : "");
  const body = terms([item.deck, moment?.deck, "summary" in item ? item.summary : item.section].join(" "));
  const fields = { title, headlines, keywords, body };
  vocabulary.set(item, fields);
  return fields;
}

function queryTokens(query: string) {
  return [...new Set(terms(query))];
}

function rank(item: SearchItem, tokens: string[]) {
  const phrase = tokens.join(" ");
  if (startingPoints.get(phrase) === destination(item)) return 50;
  const { title, headlines, keywords, body } = indexedTerms(item);
  let score = 0;
  for (const token of tokens) {
    const match = (word: string) => word === token || (token.length >= 4 && word.startsWith(token));
    if (title.includes(token)) score += 10;
    else if (keywords.some(match)) score += 8;
    else if (title.some(match)) score += 6;
    else if (body.some(match)) score += 2;
    else return 0;
  }
  // Exact brand or generic matches take precedence over incidental mentions.
  if (item.section === "Medication" && tokens.every(token => title.includes(token))) score += 12;
  return score + (headlines.includes(phrase) ? 20 : 0);
}

export function searchIndex(items: SearchItem[], query: string) {
  if (!query.trim()) return items.filter(item => "slug" in item);
  const tokens = queryTokens(query);
  if (!tokens.length) return [];
  return items.map(item => ({ item, score: rank(item, tokens) }))
    .filter(row => row.score > 0)
    .sort((a,b) => b.score - a.score)
    .map(row => row.item);
}

export function articleMatcher(query: string) {
  if (!query.trim()) return () => true;
  const tokens = queryTokens(query);
  return (article: SearchArticle) => tokens.length > 0 && rank(article, tokens) > 0;
}
