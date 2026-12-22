import { ArticleArt } from "@/components/EditorialFrame";
import Link from "next/link";
import { articles } from "@/lib/articles";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { ArticleEndPanel } from "@/components/ArticleEndPanel";

import { related } from "@/lib/related";

export function RelatedArticles({ slug, max = 3 }: { slug: string; max?: number }) {
  const current = articles.find((a) => a.slug === slug);
  if (!current) return null;

  const series = current.afterHoursSeries
    ? articles.filter(a => a.afterHoursSeries === current.afterHoursSeries) : [];
  const index = series.indexOf(current);
  const picks = (related[slug] ?? []).flatMap(target =>
    articles.filter(a => a.slug === target && a.slug !== slug)
  ).slice(0, max);
  const urgent = ["overdose-on-a-night-out", "priapism-clock", "penile-injections", "stuck-cock-ring"].includes(slug);

  return (
    <>
      <footer className="sos-note" style={{ marginTop: "32px" }}>
        <Link prefetch={false} href="/methodology#corrections">Report a correction</Link>
      </footer>
      {!urgent && <div style={{ marginTop: "48px" }}>
        <ArticleEndPanel slug={slug} section={current.section} cta={current.cta} />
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
            prefetch={false}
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
    {series.length > 1 && <nav aria-label="In this series" className="mt-8 grid gap-3">
      {series[index-1] && <Link prefetch={false} href={"/learn/"+series[index-1].slug}>← Previous · {series[index-1].title}</Link>}
      <Link prefetch={false} href={"/series#"+current.afterHoursSeries}>All in this series</Link>
      {series[index+1] && <Link prefetch={false} href={"/learn/"+series[index+1].slug}>Next · {series[index+1].title} →</Link>}
    </nav>}
    </>
  );
}