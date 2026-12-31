import { expect, test } from "@playwright/test";
import { nextSteps } from "../src/lib/related";

const sheet = "/tools/appointment-sheet";
const referrals = Object.entries(nextSteps).filter(([, step]) => step.href === sheet);

test("all ten article links offer one private, optional question", async ({ page }) => {
  expect(referrals).toHaveLength(10);
  expect(new Set(referrals.map(([, step]) => step.question)).size).toBe(10);
  const sent: string[] = [];
  page.on("request", request => {
    const data = request.url() + (request.postData() ?? "");
    if (referrals.some(([, { question }]) => question &&
      (data.includes(question) || data.includes(encodeURIComponent(question))))) sent.push(request.method());
  });
  for (const [slug, { question }] of referrals) {
    expect(question, slug).toBeTruthy();
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto("/learn/" + slug);
    const link = page.locator(".next-reading");
    await expect(link).toHaveAttribute("href", sheet);
    await link.click();
    await expect(page).toHaveURL(sheet);
    const choice = page.getByRole("checkbox", { name: question!, exact: true });
    await expect(choice).toBeVisible();
    await expect(page.locator(".appointment-sheet")).toHaveCSS("background-color", "rgb(240, 233, 222)");
    await expect(page.locator(".visit-question legend")).toHaveCSS("color", "rgb(113, 56, 14)");
    await expect(page.getByLabel("In your words")).toHaveCSS("font-size", "16px");
    await expect(choice).not.toBeChecked();
    const summary = page.locator(".sos-clinician-print");
    await expect(summary).not.toContainText(question!);
    await expect(page.getByRole("button", { name: /Print \/ save/ })).toBeDisabled();
    await choice.check();
    await expect(summary.locator("li")).toHaveText([question!]);
    await expect(summary.locator("dt")).toHaveText(["Questions"]);
    for (const width of [320, 1440]) {
      await page.setViewportSize({ width, height: 740 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth), slug).toBe(width);
      await choice.focus();
      await expect.poll(() => choice.evaluate(input => {
        const bar = document.querySelector(".safety-bar")!.getBoundingClientRect();
        const rect = input.getBoundingClientRect();
        return rect.top >= 0 && rect.bottom <= bar.top;
      }), { message: slug }).toBe(true);
    }
    await choice.uncheck();
    await expect(summary).not.toContainText(question!);
    expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
  }
  expect(sent).toEqual([]);
  await page.reload();
  await expect(page.locator(".appointment-sheet")).toHaveAttribute("aria-busy", "false");
  await expect(page.locator(".visit-question")).toHaveCount(0);
});

test("a question-only save keeps appointment history and deduplicates the printout", async ({page}) => {
  const packet = () => page.evaluate(() => JSON.parse(localStorage.getItem("sos_clinician_packet_v1")!));
  const save = page.getByRole("button", { name: /Save to Prep Packet/ });
  await page.goto(sheet);
  await page.getByLabel("In your words").fill("Existing notes");
  await save.click();
  const before = await packet();
  await page.goto("/learn/sleep-and-erections");
  await page.locator(".next-reading").press("Enter");
  const question = nextSteps["sleep-and-erections"].question!;
  await page.getByLabel(question, { exact: true }).check();
  await page.getByLabel("Your own, one per line").fill(question);
  expect(await packet()).toEqual(before);
  await page.emulateMedia({media:"print"});
  await expect(page.locator(".visit-question")).toBeHidden();
  await expect(page.locator(".sos-sheet__out li")).toHaveText([question]);
  const pdf = await page.pdf({ format: "Letter" });
  expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
  await page.emulateMedia({media:"screen"});
  await save.click();
  const after = await packet();
  expect(after.appointment).toEqual(before.appointment);
  expect(after.questions).toEqual([{ id: expect.any(String), text: question }]);
  await page.goBack();
  await expect(page).toHaveURL("/learn/sleep-and-erections");
  await page.goForward();
  await expect(page.locator(".appointment-sheet")).toHaveAttribute("aria-busy", "false");
  await expect(page.locator(".visit-question")).toHaveCount(0);
});
