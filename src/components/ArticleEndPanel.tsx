import Link from "next/link";
import { UtilityPanel, utilitiesForSection } from "@/components/UtilityPanel";
import type { Article } from "@/lib/articles";
import { validateCta } from "@/lib/content/schema";

export function ArticleEndPanel({ slug, section, cta }: Pick<Article, "slug" | "section" | "cta">) {
  if (cta !== undefined) validateCta(cta);
  return (
    <UtilityPanel rows={cta ? ["zip"] : utilitiesForSection(section)} idPrefix={`article-${slug}`} steel>
      {cta && (
        <Link prefetch={false} href={cta.href} className="sos-home__panel-row sos-home__panel-link">
          <span className="sos-home__panel-title">{cta.label} →</span>
          <span className="sos-note">{cta.blurb}</span>
        </Link>
      )}
    </UtilityPanel>
  );
}
