import { pageMetadata } from "@/lib/page-metadata";
import { seriesDetails, seriesIds, seriesLabels } from "@/lib/after-hours";
import { evidence } from "@/assets/brand/signals";
import { articles } from "@/lib/articles";

export const metadata = pageMetadata({
  title: "Article series",
  path: "/series",
  description: "Follow the Miami After Hours and Chemsex series in reading order, with evidence grades and links to every article in each series.",
});

export default function Page() {
  return (
    <article className="sos-container reference-index">
      <h1 className="sos-h1">Article series</h1>
      <p><a href="/after-hours">Read After Hours →</a></p>
      {(["clinical","situational"] as const).map(kind => <section key={kind}>
        <h2 className="sos-h2">{kind === "clinical" ? "Clinical" : "Situational"} series</h2>
        {seriesIds.filter(id => seriesDetails[id].kind === kind).map(id => {
          const {frame,start} = seriesDetails[id];
          const group = articles.filter(a => a.afterHoursSeries === id);
          const first = group.find(a => a.slug === start)!;
          return <div id={id} key={id}>
            <h3 className="sos-kicker">{seriesLabels[id]} · {group.length} articles</h3>
            <p>{frame}</p>
            <ol>{[first,...group.filter(a => a !== first)].map(a => <li key={a.slug}>
              {a === first && <strong>Start here · </strong>}
              <a href={"/learn/"+a.slug}>{a.title}</a> · {evidence[a.grade].label}
            </li>)}</ol>
          </div>;
        })}
      </section>)}
    </article>
  );
}
