import { pageMetadata } from "@/lib/page-metadata";
import { seriesIds, seriesLabels } from "@/lib/after-hours";
import { evidence } from "@/assets/brand/signals";
import { articles } from "@/lib/articles";

const frames = {
  "miami-after-hours": "How training, nightlife, sleep and sex intersect on a night out and the morning after.",
  chemsex: "Recognize risk during sex involving drugs and plan what to discuss with your clinician.",
};
export const metadata = pageMetadata({
  title: "Article series",
  path: "/series",
  description: "Follow the Miami After Hours and Chemsex series in reading order, with evidence grades and links to every article in each series.",
});

export default function Page() {
  return (
    <article className="sos-container reference-index">
      <h1 className="sos-h1">Article series</h1>
      {seriesIds.map(id => {
        const group = articles.filter(a => a.afterHoursSeries === id);
        return <section id={id} key={id}>
          <h2>{seriesLabels[id]} · {group.length} articles</h2>
          <p>{frames[id]}</p>
          <ol>{group.map(a => <li key={a.slug}><a href={"/learn/"+a.slug}>{a.title}</a> · {evidence[a.grade].label}</li>)}</ol>
        </section>;
      })}
    </article>
  );
}
