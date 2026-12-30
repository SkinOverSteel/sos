import { articles } from "@/lib/articles";
import { groupMoments } from "@/lib/moment-groups";
import { pageMetadata } from "@/lib/page-metadata";
import { MomentRow } from "@/components/MomentRow";

export const metadata = pageMetadata({
  title: "After Hours",
  description: "Read stories about nightlife, sex, training and the morning after. Each article includes its evidence grade, review date and named sources.",
  path: "/after-hours",
});

export default function AfterHours() {
  const groups = groupMoments(articles.filter(a => a.afterHours));
  return <div className="night-index night-width">
    <h1>After Hours</h1>
    <p>After Hours is a selection. <a href="/learn">The full library is organized by moment.</a></p>
    <a href="/series">All series →</a>
    {groups.map(({ id, name, list }) => (
      <section key={id} id={id} aria-labelledby={`selection-${id}`}>
        <div className="sos-lib__head">
          <h2 id={`selection-${id}`}><a href={`#${id}`}>{name}</a></h2>
        </div>
        {list.map(article => <MomentRow key={article.slug} article={article} />)}
      </section>
    ))}
  </div>;
}
