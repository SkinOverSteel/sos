import { expect, test, type Page } from "@playwright/test";

/**
 * What a member types is what the clinician reads. These type key by key:
 * fill() sets a value in one step and hides fields that rewrite it midway.
 */
async function retype(page: Page, label: string, text: string) {
  const field = page.getByLabel(label);
  await field.click();
  await field.press("ControlOrMeta+a");
  await field.press("Backspace");
  await field.pressSequentially(text);
  await field.blur();
  return field;
}

test("the Log keeps a SHIM score as typed, and says when it can't", async ({ page }) => {
  await page.goto("/log");
  await page.getByRole("button", { name: "Start a log" }).click();
  const sheet = page.locator(".sos-clinician-print");
  for (const score of ["18", "21", "7"]) {
    await expect(await retype(page, "SHIM score (5–25)", score)).toHaveValue(score);
    await expect(sheet).toContainText(`${score} / 25`);
  }
  await expect(await retype(page, "SHIM score (5–25)", "3")).toHaveValue("3");
  await expect(page.getByText("Not saved. Enter a whole number from 5 to 25.")).toBeVisible();
  await expect(sheet).toContainText("not taken");

  await page.getByLabel("Category").selectOption("trt");
  await page.getByLabel("Close this log").selectOption("improved");
  await expect(await retype(page, "SHIM score now (5–25)", "22")).toHaveValue("22");
  await expect(sheet).toContainText("Improved");
});

test("the Log's sheet calls unsupervised use what it is", async ({ page }) => {
  await page.goto("/log");
  await page.getByRole("button", { name: "Start a log" }).click();
  await page.getByLabel("Category").selectOption("unsupervised");
  const sheet = page.locator(".sos-clinician-print");
  await expect(sheet).toContainText("one unsupervised trial");
  await expect(sheet).toContainText("Taken without a prescription");
  await expect(sheet).not.toContainText(/as prescribed|supervised trial: baseline, the prescribed/);
  await expect(sheet.locator(".sos-letterhead__legend li")).toHaveCount(2);

  await page.getByLabel("Date", { exact: true }).nth(1).fill("2099-01-01");
  await page.getByRole("group", { name: "Hard enough" }).getByRole("button", { name: "3" }).click();
  await page.getByRole("group", { name: "Confidence" }).getByRole("button", { name: "3" }).click();
  await expect(page.getByText("Use today or an earlier date.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Add check-in" })).toBeDisabled();
});

test("an eight-week log prints on one page", async ({ page }) => {
  const day = (n: number) => new Date(Date.UTC(2026, 8, 1 + 7 * n)).toISOString().slice(0, 10);
  await page.addInitScript((log) => localStorage.setItem("sos.log.v1", JSON.stringify(log)), {
    version: 1, createdAt: "2026-09-01T12:00:00.000Z", updatedAt: "2026-11-01T12:00:00.000Z",
    baseline: { date: day(0), shim: 14, notes: "Two morning draws, 310 and 295. Gradual change over a year." },
    intervention: { category: "trt", name: "Testosterone cypionate", regimen: "As on the label", prescriber: "Urology clinic", started: day(0) },
    checkins: Array.from({ length: 8 }, (_, i) => ({ id: `c${i}`, date: day(i + 1), firmness: 3, confidence: 3, sideEffects: "", notes: "" })),
    outcome: { date: day(9), result: "improved", shim: 20, summary: "Better by week eight." },
  });
  await page.goto("/log");
  await expect(page.getByText(/Stage · Closed · 8 check-ins/)).toBeVisible();
  const pdf = await page.pdf({ format: "Letter", margin: { top: "0.4in", bottom: "0.4in", left: "0.4in", right: "0.4in" } });
  expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
});

test("the cost estimator takes a typed price and asks for vials, never a dose", async ({ page }) => {
  await page.goto("/tools/treatment-cost");
  await expect(page.locator("form.sos-frame__body")).not.toHaveAttribute("inert"); // Locked until the script runs.
  await expect(await retype(page, "Price per tablet", "5")).toHaveValue("5");
  await expect(await retype(page, "Price per tablet", "")).toHaveValue("1");
  await page.getByRole("button", { name: "Tadalafil 5 mg daily" }).click();
  await expect(page.getByLabel("Tablets per month")).toHaveValue("30");
  await page.getByRole("button", { name: "Sildenafil", exact: true }).click();
  await expect(page.getByLabel("Tablets per month")).toHaveValue("8");

  await page.getByRole("button", { name: "Testosterone therapy", exact: true }).click();
  await retype(page, "Vials filled per year", "4");
  await page.getByRole("button", { name: "Estimate the year" }).click();
  const sheet = page.locator(".sos-clinician-print");
  await expect(sheet).toContainText("4 vials/yr at $51.00");
  // Prices are not evidence, so the sheet carries no grade.
  await expect(sheet.locator(".sos-badge")).toHaveCount(0);
});

test("the free T sheet keeps its date after an edit and leaves room for the draw", async ({ page }) => {
  await page.goto("/tools/free-testosterone");
  await expect(page.locator("form.sos-frame__body")).not.toHaveAttribute("inert"); // Locked until the script runs.
  await page.locator("#totalT").pressSequentially("500");
  await page.locator("#shbg").pressSequentially("40");
  await page.getByRole("button", { name: "Calculate free T" }).click();
  const sheet = page.locator(".sos-clinician-print");
  await expect(sheet).toContainText("9.2 ng/dL · 317 pmol/L");
  await expect(sheet).toContainText("Blood draw · Date and time:");
  await page.locator("#albumin").fill("4");
  await expect(sheet.locator(".sos-letterhead__sub")).toContainText(/Calculated \w{3} \d{1,2}, \d{4}/);
});

test("no tool asks for a dose, a frequency or a titration", async ({ page }) => {
  const banned = /\bdos(e|es|age|ing)\b|\bmg\b|\bmcg\b|frequency|titrat/i;
  const labels = () => page.locator("main label:visible, main legend:visible").allInnerTexts();
  for (const path of ["treatment-cost", "free-testosterone", "erectile-function-score", "assay-grader", "appointment-sheet"]) {
    await page.goto(`/tools/${path}`);
    if (path === "treatment-cost") await page.getByRole("button", { name: "Testosterone therapy", exact: true }).click();
    for (const text of await labels()) expect(text, path).not.toMatch(banned);
  }
  await page.goto("/log");
  await page.getByRole("button", { name: "Start a log" }).click();
  for (const category of ["trt", "injection", "unsupervised"]) {
    await page.getByLabel("Category").selectOption(category);
    for (const text of await labels()) expect(text, category).not.toMatch(banned);
  }
});

test("refreshing Near Me during a lookup keeps the ZIP", async ({ page }) => {
  let hold = true;
  await page.route("**/zips/296.json", (route) => route.fulfill({ json: { "29621": [34.52, -82.64, "Anderson", "SC"] } }));
  await page.route("**/pois/*.json", async (route) => {
    if (!hold) await route.fulfill({ json: [] }); // Held: the lookup never finishes.
  });
  await page.goto("/near-me?zip=29621");
  await expect(page).toHaveURL(/\/near-me#zip=29621$/);
  hold = false;
  await page.reload();
  await expect(page.locator(".care-results")).toBeVisible();
});
