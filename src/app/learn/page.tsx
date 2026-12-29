import { topics, topicPath } from "@/lib/topics";
import { ArticleSearch } from "@/components/ArticleSearch";
import { pageMetadata } from "@/lib/page-metadata";
import { articles } from "@/lib/articles";
import { JsonLd } from "@/components/JsonLd";
import { learnHubJsonLd } from "@/lib/jsonld";
import { LibraryBrowser } from "@/components/LibraryBrowser";
import { tonight } from "@/lib/moments";

export const metadata = pageMetadata({
  title: "Learn",
  description: "Find a moment that sounds familiar. Search men’s sexual health articles by question, evidence grade or series and follow the sources.",
  path: "/learn",
});

export default function LearnHub() {
  const order = [...tonight.map(slug => articles.find(a => a.slug === slug)!),
    ...articles.filter(a => !tonight.includes(a.slug))];
  return <div className="night-index night-width">
    <JsonLd data={learnHubJsonLd()} />
    <h1>The library</h1>
    <nav className="tool-paths" aria-label="More reading">
      <ArticleSearch />
      <a href="/after-hours">After Hours →</a><a href="/series">Series →</a>
      <a href="/reputation-vs-label">Reputation vs. Label →</a>
      <a href="/methodology">How we grade evidence →</a>
    </nav>
    <details id="topics">
      <summary>Topic guides</summary>
      <nav className="tool-paths" aria-label="Topic guides">
        {topics.map(t => <a key={t.slug} href={topicPath(t)}>{t.title}</a>)}
      </nav>
    </details>
    <LibraryBrowser articles={order} />
  </div>;
}
