import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GET } from "@/app/llms.txt/route";
import sitemap from "@/app/sitemap";
import { JsonLd } from "@/components/JsonLd";
import { articles } from "@/lib/articles";
import { META } from "@/lib/nearme";
import { PAGE_DATES } from "@/lib/page-dates";
import { lastChanged } from "@/lib/review";
import { SITE } from "@/lib/site";

const day = (value: string | Date | undefined) => value && new Date(value).toISOString().slice(0, 10);

describe("sitemap", () => {
  const entries = new Map(sitemap().map(entry => [entry.url.slice(SITE.url.length) || "/", entry]));

  it("dates every entry, and none in the future", () => {
    const today = new Date().toISOString().slice(0, 10);
    for (const [path, { lastModified }] of entries) {
      expect(day(lastModified), path).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(day(lastModified)! <= today, path).toBe(true);
    }
  });

  it("takes each date from the record the page itself shows", () => {
    for (const article of articles) expect(day(entries.get(`/learn/${article.slug}`)?.lastModified)).toBe(lastChanged(article));
    expect(day(entries.get("/support")?.lastModified)).toBe(PAGE_DATES["/support"]);
    expect(day(entries.get("/map/tx")?.lastModified)).toBe(META.built);
    expect(entries.has("/prep-packet")).toBe(true);
  });
});

describe("llms.txt", () => {
  it("gives each article its grade and review status without implying medical review", async () => {
    const text = await GET().text();
    const rows = text.split("\n").filter(line => line.includes(`](${SITE.url}/learn/`));
    expect(rows).toHaveLength(articles.length);
    for (const row of rows) expect(row).toMatch(/\[Evidence: [^.]+\. (Editorial review|Medically reviewed by .+,) \d{4}-\d{2}-\d{2}(; edited \d{4}-\d{2}-\d{2})?\]$/);
    const signedOff = articles.filter(a => a.clinicianReview).length;
    expect(text).toContain(`${signedOff} of ${articles.length} articles carry a named clinician's sign-off`);
    expect(rows.filter(row => row.includes("Medically reviewed"))).toHaveLength(signedOff);
  });

  it("does not advertise dosing or rescue numbers the site does not publish", async () => {
    const text = await GET().text();
    expect(text).not.toMatch(/reversal numbers|dosing numbers|dosing and/i);
    expect(text).toContain("sends readers to the emergency department");
  });
});

it("keeps registry names from closing the structured-data script", () => {
  const html = renderToStaticMarkup(JsonLd({ data: { name: "</script><b>Clinic" } }));
  expect(html.match(/<\/script>/g)).toHaveLength(1);
  expect(JSON.parse(html.replace(/^<script[^>]*>|<\/script>$/g, ""))).toEqual({ name: "</script><b>Clinic" });
});
