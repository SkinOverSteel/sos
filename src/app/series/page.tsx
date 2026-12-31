import { volumeOne, volumeTwo, secondTitle, essayPath, volume } from "@/lib/desire";
import { pageMetadata } from "@/lib/page-metadata";
import { seriesDetails, seriesIds, seriesLabels } from "@/lib/after-hours";
import { evidence } from "@/assets/brand/signals";
import { articles } from "@/lib/articles";

export const metadata = pageMetadata({
  title: "Article series",
  path: "/series",
  description: "Read The Chemistry of Desire, Miami After Hours and Chemsex in order, with links to the research behind each story.",
});

export default function Page() {
  return (
    <article className="sos-container reference-index">
      <h1 className="sos-h1">Article series</h1>
      <p><a href="/after-hours">Read After Hours →</a></p>
      <section id="chemistry-of-desire">
        <h2 className="sos-h2">{volume} · Volume I</h2>
        <p>A pair of earrings, a voice he’s never heard and a text at 2:17. Three essays about one couple and the distance between wanting and feeling.</p>
        <ol>{volumeOne.map((essay,i) => <li key={essay.slug}>
          {i === 0 && <strong>Start here · </strong>}
          <a href={essayPath(essay.slug)}>{essay.title}</a> · {evidence[essay.grade].label}
        </li>)}</ol>
      </section>
      <section id="chemistry-of-desire-ii">
        <h2 className="sos-h2">{volume} · Volume II · {secondTitle}</h2>
        <p>One Thursday evening, told twice. Follow him from the hotel bar to the kitchen sink. Open The Other Side in each essay to hear Mara’s version.</p>
        <ol>{volumeTwo.map(essay => <li key={essay.slug}>
          <a href={essayPath(essay.slug)}>{essay.title}</a> · {evidence[essay.grade].label}
        </li>)}</ol>
      </section>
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
