import { test, expect } from "@playwright/test";

for (const width of [320,1440]) {
  test(`read both volumes in order at ${width}px`, async ({page}) => {
    await page.setViewportSize({width,height:820});
    await page.goto("/series");
    const list = page.locator("#chemistry-of-desire ol a");
    await expect(list).toHaveCount(3);
    const second = page.locator("#chemistry-of-desire-ii ol a");
    await expect(second).toHaveCount(3);
    const titles = [...await list.allTextContents(), ...await second.allTextContents()];
    await list.first().click();
    for (const [index,slug] of ["the-erection","somebody-new","anticipation","the-seat-beside-you","wanted-first","close-tonight"].entries()) {
      await expect(page).toHaveURL(new RegExp("/series/chemistry-of-desire/"+slug+"$"));
      const article = page.locator(".desire-essay");
      await expect(article.locator("h1")).toHaveText(titles[index]);
      await expect(article.getByText("Editorial opening",{exact:true})).toBeVisible();
      await expect(article.getByRole("link",{name:"Editorial opening"})).toHaveCount(0);
      await expect(article.locator(".evidence-badge")).toBeVisible();
      await expect(article.locator('aside a[href^="https://pubmed.ncbi.nlm.nih.gov/"]')).toHaveCount(index === 1 || index === 2 ? 2 : 1);
      const reveal = article.locator("details.desire-other");
      await expect(reveal).toHaveCount(index >= 3 ? 1 : 0);
      if (index >= 3) {
        await expect(article.locator(".sos-kicker")).toContainText("What We Finally Say");
        const first = reveal.locator("p").first();
        await expect(first).toBeHidden();
        const toggle = reveal.locator("summary");
        await toggle.press("Enter");
        await expect(first).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        await toggle.press("Space");
        await expect(first).toBeHidden();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      const onward = article.locator("footer a");
      await expect(onward).toHaveCount(1);
      await onward.click();
    }
    await expect(page).toHaveURL(/\/learn\/low-desire-vs-ed$/);
  });
}
