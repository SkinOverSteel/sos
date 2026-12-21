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
import { SourcesCard } from "@/components/SourcesCard";

function articleFor(slug: string) {
  const article = articles.find(item => item.slug === slug);
  if (!article) throw new Error(`Missing Learn article: ${slug}`);
  return article;
}

export function afterHoursMetadata(slug: string): Metadata {
  const { title: headline, seoTitle, summary, seoDescription } = articleFor(slug);
  const description = seoDescription ?? summary;
  const title = seoTitle ?? headline;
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
      <SourcesCard slug={slug} note="The scenes and dialogue are illustrative. This is general education." />
      <Faq slug={slug} />
      <RelatedArticles slug={slug} />
    </ArticleShell>
  );
}
