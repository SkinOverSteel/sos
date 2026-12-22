import { expect, test } from "@playwright/test";
import { articles } from "../src/lib/articles";

test("updates default to all, with counts and honest empty states", async ({page}) => {
  await page.goto("/updates");
  const filters = page.getByRole("group",{name:"Filter updates"});
  await expect(filters.getByRole("button",{name:/^All/})).toHaveAttribute("aria-pressed","true");
  for (const [kind,label] of [["grade","Grade change"],["correction","Correction"]] as const) {
    const count = articles.flatMap(a => a.changes ?? []).filter(change => change.kind === kind).length;
    await filters.getByRole("button",{name:label+" "+count}).click();
    await expect(page.locator("main ol li")).toHaveCount(count);
    if (!count) await expect(page.locator("main [role=status]")).toHaveText(/recorded/);
  }
  await filters.getByRole("button",{name:"Review "+articles.length}).click();
  await expect(page.locator("main ol li")).toHaveCount(articles.length);
  await page.getByRole("navigation",{name:"Years"}).getByRole("link").first().click();
  await expect(page).toHaveURL(/#year-\d{4}$/);
});
