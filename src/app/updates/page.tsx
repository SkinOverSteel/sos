import { pageMetadata } from "@/lib/page-metadata";
import { articles } from "@/lib/articles";
import { UpdateFeed } from "./UpdateFeed";

export const metadata = pageMetadata({
  title: "Editorial updates",
  path: "/updates",
  description: "Browse the latest review dates and recorded changes to evidence grades for articles in the Skin Over Steel library.",
});

export default function Page() {
  const entries = articles.flatMap(({slug,title,reviewed,grade,changes=[]}) => [
    {slug,title,date:reviewed,kind:"review" as const,grade},
    ...changes.map(change => ({slug,title,...change})),
  ]).sort((a,b) => b.date.localeCompare(a.date));
  return (
    <article className="sos-container reference-index">
      <h1 className="sos-h1">Editorial updates</h1>
      <p>Latest review per article, with recorded grade changes and corrections. <a href="/corrections">Report an error</a>.</p>
      <UpdateFeed entries={entries} />
    </article>
  );
}
