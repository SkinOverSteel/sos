import { test, expect } from "@playwright/test";

for (const width of [320,1440]) {
  test(`read all three essays in order at ${width}px`, async ({page}) => {
    await page.setViewportSize({width,height:820});
    await page.goto("/series");
    const list = page.locator("#chemistry-of-desire ol a");
    await expect(list).toHaveCount(3);
    const titles = await list.allTextContents();
    await list.first().click();
    for (const [index,slug] of ["the-erection","somebody-new","anticipation"].entries()) {
      await expect(page).toHaveURL(new RegExp("/series/chemistry-of-desire/"+slug+"$"));
      const article = page.locator(".desire-essay");
      await expect(article.locator("h1")).toHaveText(titles[index]);
      await expect(article.getByText("Editorial opening",{exact:true})).toBeVisible();
      await expect(article.getByRole("link",{name:"Editorial opening"})).toHaveCount(0);
      await expect(article.locator(".evidence-badge")).toBeVisible();
      await expect(article.locator('aside a[href^="https://pubmed.ncbi.nlm.nih.gov/"]')).toHaveCount(index ? 2 : 1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      const onward = article.locator("footer a");
      await expect(onward).toHaveCount(1);
      await onward.click();
    }
    await expect(page).toHaveURL(/\/learn\/low-desire-vs-ed$/);
  });
}
