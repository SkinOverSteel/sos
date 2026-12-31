import { VisitLink } from "./VisitQuestion";
import { nextSteps } from "@/lib/related";

export function RelatedArticles({ slug }: { slug: string }) {
  const step = nextSteps[slug];
  if (!step) throw new Error(`Missing article ending for ${slug}`);
  if (step.question) return <VisitLink question={step.question}>{step.label}&nbsp;→</VisitLink>;
  return <a className="next-reading" href={step.href}>{step.label}&nbsp;→</a>;
}
