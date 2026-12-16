import { ArticleArt } from "@/components/EditorialFrame";
import Link from "next/link";
import { articles } from "@/lib/articles";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { UtilityPanel, utilitiesForSection } from "@/components/UtilityPanel";

import { related } from "@/lib/related";

export function RelatedArticles({ slug, max = 3 }: { slug: string; max?: number }) {
  const current = articles.find((a) => a.slug === slug);
  if (!current) return null;

  const picks = (related[slug] ?? []).flatMap(target =>
    articles.filter(a => a.slug === target && a.slug !== slug)
  ).slice(0, max);
  const urgent = ["overdose-on-a-night-out", "priapism-clock", "penile-injections", "stuck-cock-ring"].includes(slug);

  return (
    <>
      <footer className="sos-note" style={{ marginTop: "32px" }}>
        <Link href="/methodology#corrections">Report a correction</Link>
      </footer>
      {!urgent && <div style={{ marginTop: "48px" }}>
        <UtilityPanel rows={utilitiesForSection(current.section)} idPrefix={`article-${slug}`} steel />
      </div>}
    {picks.length > 0 && <nav
      aria-label="Related reading"
      style={{
        marginTop: "32px",
        paddingTop: "28px",
        borderTop: "1px solid var(--sos-line-soft)",
      }}
    >
      <p className="sos-kicker" style={{ marginBottom: "16px" }}>
        Continue reading
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {picks.map((a) => (
          <Link
            key={a.slug}
            href={`/learn/${a.slug}`}
            className="sos-card reading-next"
            style={{ textDecoration: "none" }}
          >
            <ArticleArt slug={a.slug} />
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                flexWrap: "wrap",
                marginBottom: "6px",
              }}
            >
              <span className="sos-kicker">{a.section}</span>
              <EvidenceBadge grade={a.grade} />
            </div>
            <h3
              className="sos-h2"
              style={{ textTransform: "none", margin: 0 }}
            >
              {a.title}&nbsp;&rarr;
            </h3>
          </Link>
        ))}
      </div>
    </nav>}
    </>
  );
}