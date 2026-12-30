import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

for (const path of ["/log", "/prep-packet"]) {
  test(`${path} keeps dated observations separate and private on mobile`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.addInitScript(() => {
      localStorage.setItem("sos_clinician_packet_v1", JSON.stringify({
        version: 1, updatedAt: "", questions: [],
        labSnapshot: { date: "Oct 3, 2026", totalT: 15, totalTUnit: "nmol/L", freeT: 8.3 },
        symptomBaseline: { date: "Feb 30, 2026", score: 16, severity: "example" },
      }));
      localStorage.setItem("sos.log.v1", JSON.stringify({
        version: 1, createdAt: "", updatedAt: "",
        baseline: { date: "2026-10-01", shim: 15, notes: "" },
        intervention: { category: "pde5", name: "Example", started: "2026-10-02", regimen: "", prescriber: "" },
        checkins: ["Headache", "Dizziness"].map((sideEffects, i) => ({
          id: String(i), date: "2026-10-08", firmness: 3, confidence: 2, notes: "Private note", sideEffects,
        })),
        outcome: { date: "2026-10-10", result: "stopped", shim: null, summary: "" },
      }));
    });
    await page.goto(path);
    const timeline = page.locator(".visit-history");
    await timeline.locator("summary").press("Enter");
    await expect(timeline.locator("li strong")).toHaveText([
      "Log baseline", "Intervention start", "Lab snapshot saved", "Weekly check-in",
      "Weekly check-in", "Reported outcome", "Self-check saved",
    ]);
    for (const detail of ["Headache", "Dizziness", "Date unknown", "Stopped early", "15 nmol/L", "Estimated free T"]) {
      await expect(timeline).toContainText(detail);
    }
    await expect(timeline).not.toContainText("Private note");
    expect(await timeline.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.addScriptTag({ content: readFileSync("node_modules/axe-core/axe.min.js", "utf8") });
    const issues = await timeline.evaluate(async el => {
      // @ts-expect-error axe injected by the test
      return (await window.axe.run(el)).violations;
    });
    expect(issues).toEqual([]);
    await page.emulateMedia({ media: "print" });
    await expect(timeline).toBeHidden();
    await page.emulateMedia({ media: "screen" });
    await timeline.getByRole("link").click();
    await expect(page).toHaveURL(/\/learn\/is-it-helping$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Next week’s follow-up has one question beside it");
  });
}
