import { pageMetadata } from "@/lib/page-metadata";
import { articles } from "@/lib/articles";
import { evidence } from "@/assets/brand/signals";

const entries = articles.flatMap(({slug,title,reviewed,grade,changes=[]}) => [
  {slug,title,date:reviewed,label:"Review · "+evidence[grade].label},
  ...changes.map(change => ({slug,title,date:change.date,label:change.kind === "correction"
    ? "Correction — "+change.note
    : evidence[change.from].label+" → "+evidence[change.to].label})),
]).sort((a,b) => b.date.localeCompare(a.date));
export const metadata = pageMetadata({
  title: "Editorial updates",
  path: "/updates",
  description: "See the most recent editorial review for each article, along with recorded evidence grade changes and corrections at Skin Over Steel.",
});

export default function Page() {
  return (
    <article className="sos-container reference-index">
      <h1 className="sos-h1">Editorial updates</h1>
      <p>Latest review per article, plus recorded grade changes and corrections. <a href="/corrections">Report an error</a>.</p>
      <ol>{entries.map(({date, slug, title, label},i) =>
        <li key={i}><time dateTime={date}>{date}</time> · {label}<br /><a href={"/learn/"+slug}>{title}</a></li>
      )}</ol>
    </article>
  );
}
