import { describe, expect, it } from "vitest";
import { GET } from "@/app/article-index.json/route";
import { groupMoments } from "@/lib/moment-groups";
import { destination, searchIndex, type SearchItem } from "@/lib/article-search";
import { articles } from "@/lib/articles";
import { moments } from "@/lib/moments";

describe("After Hours search", () => {
  it("finds every headline, kicker and deck in both searches without publishing the scene in the index", async () => {
    const index: SearchItem[] = await GET().json();
    const library = articles.map(a => ({ ...a, moment: moments[a.slug] }));
    expect(index.filter(a => "slug" in a)).toHaveLength(library.length);
    for (const article of library) {
      const { title, query, deck } = article.moment;
      const path = "/learn/" + article.slug;
      expect(index.find(a => destination(a) === path)).toHaveProperty("moment", { title, query, deck });
      for (const phrase of [title, query, deck]) {
        const results = searchIndex(index, phrase);
        expect(destination(results[0]), phrase).toBe(path);
        const groups = groupMoments(searchIndex(library, phrase), "search");
        expect(destination(groups[0].list[0]), phrase).toBe(path);
        expect(groups.flatMap(group => group.list.map(destination)).sort(), phrase)
          .toEqual(results.filter(a => "slug" in a).map(destination).sort());
      }
    }
  });

  it("recognizes the same time with or without punctuation", async () => {
    const index: SearchItem[] = await GET().json();
    for (const term of ["3am", "3 AM", "3 a.m."]) {
      expect(destination(searchIndex(index, term)[0])).toBe("/learn/sleep-and-erections");
    }
  });
});
