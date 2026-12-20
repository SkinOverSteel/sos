export type ArticleCta = { label: string; href: string; blurb: string };

export function validateCta(value: unknown): asserts value is ArticleCta {
  if (!value || typeof value !== "object") throw new Error("Expected an article CTA");
  const { label, href, blurb } = value as Partial<ArticleCta>;
  if (typeof label !== "string" || !label.trim() || typeof blurb !== "string" || !blurb.trim()) {
    throw new Error("Expected a CTA label and blurb");
  }
  if (typeof href !== "string" || !href.startsWith("/") || /[\\\s\p{Cc}]/u.test(href)
    || href.startsWith("//") || /%(?![\da-f]{2})|%2f|%5c/i.test(href)
    || new URL(href, "https://example.org").pathname.startsWith("//")) {
    throw new Error("Expected an internal CTA path");
  }
}
