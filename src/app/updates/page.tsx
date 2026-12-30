import { pageMetadata } from "@/lib/page-metadata";
import { articles } from "@/lib/articles";
import { UpdateFeed, type Entry } from "./UpdateFeed";

export const metadata = pageMetadata({
  title: "Editorial updates",
  path: "/updates",
  description: "Browse the latest review dates and recorded changes to evidence grades for articles in the Skin Over Steel library.",
});

export default function Page() {
  const entries: Entry[] = articles.flatMap(({slug,title,reviewed,grade,changes=[]}) => [
    {slug,title,date:reviewed,kind:"review" as const,grade},
    ...changes.map(change => ({slug,title,...change})),
  ]);

  // This event stays in the archive as individual updated dates advance.
  const openingDay = "2026-12-29";
  entries.push({
    kind: "edit", date: openingDay,
    note: "all 75 articles received new editorial openings and moment titles.",
  });
  const batches = new Map<string, number>();
  for (const { updated } of articles) {
    if (updated && updated !== openingDay) batches.set(updated, (batches.get(updated) ?? 0) + 1);
  }
  for (const [date, count] of batches) {
    const note = count === 1 ? "1 article was edited." : `${count} articles were edited.`;
    entries.push({ kind: "edit", date, note });
  }
  entries.sort((a,b) => b.date.localeCompare(a.date));
  return (
    <article className="sos-container reference-index">
      <h1 className="sos-h1">Editorial updates</h1>
      <p>Editorial edits, latest reviews, grade changes and corrections. <a href="/corrections">Report an error</a>.</p>
      <UpdateFeed entries={entries} />
    </article>
  );
}
