import { nextSteps } from "@/lib/related";

export function RelatedArticles({ slug }: { slug: string }) {
  const step = nextSteps[slug];
  if (!step) throw new Error(`Missing article ending for ${slug}`);
  return <a className="next-reading" href={step.href}>{step.label}&nbsp;→</a>;
}
