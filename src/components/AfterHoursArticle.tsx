import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArticleMeta } from "@/components/ArticleMeta";
import { ArticleShell } from "@/components/ArticleShell";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { RelatedArticles } from "@/components/RelatedArticles";
import { seriesLabels, type AfterHoursSeries } from "@/lib/after-hours";
import { articles } from "@/lib/articles";
import { withReview } from "@/lib/jsonld";
import { SITE } from "@/lib/site";
import { SOURCES } from "@/lib/sources";

function articleFor(slug: string) {
  const article = articles.find(item => item.slug === slug);
  if (!article) throw new Error(`Missing Learn article: ${slug}`);
  return article;
}

export function afterHoursMetadata(slug: string): Metadata {
  const { title, summary: description } = articleFor(slug);
  const canonical = `/learn/${slug}`;
  return {
    title, description, alternates: { canonical },
    openGraph: { title, description, url: SITE.url + canonical, siteName: SITE.name, type: "article" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export function AfterHoursArticle({ slug, series, gradeNote, children }: {
  slug: string;
  series?: AfterHoursSeries;
  gradeNote: string;
  children: ReactNode;
}) {
  const { title, summary, afterHoursSeries } = articleFor(slug);
  const id = series ?? afterHoursSeries ?? "miami-after-hours";
  if (!Object.hasOwn(seriesLabels, id)) throw new Error(`Unknown After Hours series for ${slug}: ${id}`);
  return (
    <ArticleShell>
      <JsonLd data={withReview({
        "@context": "https://schema.org", "@type": "MedicalWebPage",
        name: title, description: summary, url: `${SITE.url}/learn/${slug}`,
      }, slug)} />
      <Breadcrumbs slug={slug} />
      <p className="sos-kicker">
        <Link href={`/reputation-vs-label#${id}`}>{`Sin Dept. · ${seriesLabels[id]}`}</Link>
      </p>
      <h1 className="sos-h1">{title}</h1>
      <ArticleMeta slug={slug} gradeNote={gradeNote} />
      {children}
      <div className="sos-card sos-card--deep journal-sources">
        <p className="sos-kicker">Sources</p>
        <p className="sos-note">
          {SOURCES[slug].map(({ title, url }, index) => (
            <span key={url}><a href={url}>[{index + 1}] {title}</a><br /></span>
          ))}
        </p>
        <p className="sos-note">The scenes and dialogue are illustrative. This is general education.</p>
      </div>
      <Faq slug={slug} />
      <RelatedArticles slug={slug} />
    </ArticleShell>
  );
}
