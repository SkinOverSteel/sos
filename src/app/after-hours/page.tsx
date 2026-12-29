import { articles } from "@/lib/articles";
import { seriesIds, seriesLabels, seriesDetails } from "@/lib/after-hours";
import { pageMetadata } from "@/lib/page-metadata";
import { MomentRow } from "@/components/MomentRow";

export const metadata = pageMetadata({
  title: "After Hours",
  description: "Read stories about nightlife, sex, training and the morning after. Each article includes its evidence grade, review date and named sources.",
  path: "/after-hours",
});

export default function AfterHours() {
  return <div className="night-index night-width">
    <h1>After Hours</h1>
    <a href="/series">All series →</a>
    {seriesIds.map(id => {
      const {start, frame} = seriesDetails[id];
      const group = articles.filter(a => a.afterHoursSeries === id);
      return <section key={id} id={id}>
        <h2>{seriesLabels[id]}</h2>
        <p>{frame}</p>
        {[group.find(a => a.slug === start)!, ...group.filter(a => a.slug !== start)]
          .map(article => <MomentRow key={article.slug} article={article} />)}
      </section>;
    })}
  </div>;
}
