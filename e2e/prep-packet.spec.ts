import { test, expect } from "@playwright/test";

/**
 * Clinician Prep Packet + scenario presets: local-only, editable, one printed
 * page, and a clear-all that leaves nothing behind.
 */
const PACKET = "sos_clinician_packet_v1";

test("a scenario preset loads hypothetical values, saves nothing, and resets to blank", async ({ page }) => {
  await page.goto("/tools/free-testosterone?scenario=high-shbg-low-free-t&totalT=150");
  const banner = page.locator(".sos-scenario");
  await expect(banner).toContainText("Hypothetical");
  await expect(page.locator("form input").first()).toHaveValue("520"); // value params are ignored
  expect(await page.evaluate((k) => localStorage.getItem(k), PACKET)).toBeNull();

  await page.getByRole("button", { name: "Clear example · start blank" }).click();
  await expect(banner).toHaveCount(0);
  await expect(page.locator("form input").first()).toHaveValue("");
  expect(new URL(page.url()).searchParams.has("scenario")).toBe(false);
});

test("an unknown or wrong-tool preset falls back to blank inputs", async ({ page }) => {
  await page.goto("/tools/treatment-cost?scenario=high-shbg-low-free-t");
  await expect(page.locator(".sos-scenario")).toHaveCount(0);
  await page.goto("/tools/free-testosterone?scenario=does-not-exist");
  await expect(page.locator(".sos-scenario")).toHaveCount(0);
  await expect(page.locator("form input").first()).toHaveValue("");
});

test("tools feed the packet, it prints on one page, and clear-all empties storage", async ({ page }) => {
  const sent: string[] = [];
  page.on("request", (r) => r.method() !== "GET" && sent.push(`${r.method()} ${r.url()}`));

  await page.goto("/tools/treatment-cost?scenario=ed-bundled-clinic");
  await page.getByRole("button", { name: "Estimate the year" }).click();
  await page.getByRole("button", { name: "Save to Prep Packet" }).click();
  await page.evaluate(() =>
    localStorage.setItem(
      "sos.log.v1",
      JSON.stringify({
        version: 1, createdAt: "", updatedAt: "",
        baseline: { date: "2026-10-01", shim: 15, notes: "" },
        intervention: { category: "pde5", name: "Tadalafil", regimen: "", prescriber: "", started: "" },
        checkins: [{ id: "a", date: "2026-10-08", firmness: 3, confidence: 3, sideEffects: "", notes: "" }],
        outcome: null,
      })
    )
  );

  await page.goto("/prep-packet");
  const qs = page.locator(".sos-packet__qs textarea");
  await expect(qs.filter({ hasText: "/month" })).toHaveCount(1);
  await expect(qs.filter({ hasText: "hypothetical example" })).toHaveCount(1);
  await expect(page.locator(".sos-packet__print")).toContainText("Example · ED");
  await expect(qs.filter({ hasText: "1 weekly check-in logged on Tadalafil" })).toHaveCount(1);

  await qs.first().fill("My own question");
  await page.reload();
  await expect(page.locator(".sos-packet__qs textarea").first()).toHaveValue("My own question");

  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".sos-packet__print")).toBeVisible();
  await expect(page.locator(".sos-packet__danger")).toBeHidden();
  const pdf = await page.pdf({ format: "Letter" });
  expect(pdf.toString("latin1").match(/\/Count (\d+)/)?.[1]).toBe("1");
  await page.emulateMedia({ media: "screen" });

  await page.getByRole("button", { name: "Clear All Local Data" }).click();
  await page.getByRole("button", { name: "Yes, delete everything" }).click();
  await expect(page.locator(".sos-packet__danger [role=status]")).toContainText("cleared");
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("sos")))).toEqual([]);
  expect(sent).toEqual([]);
});

test("failed edits remain printable and can be retried without overwriting another tab", async ({ page, context }) => {
  await page.addInitScript(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === "sos_clinician_packet_v1" && document.body.dataset.block !== "off") throw new Error("Blocked");
      write.call(this, key, value);
    };
  });
  await page.goto("/prep-packet");
  const field = page.getByLabel("In your words");
  await field.fill("Draft for visit");
  await expect(page.locator(".sos-packet__print")).toContainText("Draft for visit");
  expect(await page.evaluate(key => localStorage.getItem(key), PACKET)).toBeNull();
  await page.evaluate(() => { document.body.dataset.block = "off"; });
  const retry = page.getByRole("button", { name: "Retry save" });
  await retry.click();
  await expect(retry).toHaveCount(0);
  await page.reload();
  await expect(field).toHaveValue("Draft for visit");
  await field.fill("Second draft");
  const other = await context.newPage();
  await other.goto("/prep-packet");
  await other.getByLabel("In your words").fill("Other tab");
  await expect(page.getByText(/stored packet changed/)).toBeVisible();
  await expect(retry).toHaveCount(0);
  await expect(field).toHaveValue("Second draft");
  await page.getByRole("button", { name: "Discard my draft" }).click();
  await expect(field).toHaveValue("Other tab");
});

test("partial clear warns and continues to clear other site keys", async ({ page }) => {
  await page.goto("/prep-packet");
  await page.evaluate(() => {
    localStorage.setItem("sos.blocked", "test");
    localStorage.setItem("unrelated", "keep");
    sessionStorage.setItem("sos.session", "test");
    const remove = Storage.prototype.removeItem;
    Storage.prototype.removeItem = function (key) {
      if (key === "sos.blocked") throw new Error("Blocked");
      remove.call(this, key);
    };
  });
  await page.getByRole("button", { name: "Clear All Local Data" }).click();
  await page.getByRole("button", { name: "Yes, delete everything" }).click();
  await expect(page.locator(".sos-packet__danger [role=status]")).toContainText("may remain");
  expect(await page.evaluate(() => [localStorage.getItem("unrelated"), sessionStorage.getItem("sos.session")])).toEqual(["keep", null]);
});

test("a malformed packet survives edits and calculator submissions", async ({ page }) => {
  await page.goto("/prep-packet");
  await page.evaluate(key => localStorage.setItem(key, "{broken"), PACKET);
  await page.reload();
  await expect(page.getByText(/couldn’t read your packet/)).toBeVisible();
  await page.getByLabel("In your words").fill("Draft");
  await page.goto("/tools/treatment-cost");
  await page.getByRole("button", { name: "Estimate the year" }).click();
  await page.getByRole("button", { name: "Save to Prep Packet" }).click();
  await expect(page.getByText(/browser couldn’t save/)).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(key), PACKET)).toBe("{broken");
});

test("reviews the exact clipboard and JSON payloads and isolates Log notes from print", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.setViewportSize({ width: 375, height: 800 });
  await page.addInitScript(() => localStorage.setItem("sos.log.v1", JSON.stringify({
    baseline: { date: "2026-01-10", shim: 15 },
    checkins: [{ date: "2026-01-18", notes: "private observation" }],
    outcome: { date: "2026-02-10", shim: 19, result: "improved" },
  })));
  await page.goto("/prep-packet");
  await expect(page.locator(".visit-overview")).toContainText("+4 points");
  const dialog = page.getByRole("dialog");
  await page.getByText("Print / save as PDF", { exact: true }).first().click();
  await expect(dialog).toContainText("+4 points");
  await expect(dialog).not.toContainText("private observation");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Copy as plain text" }).click();
  await expect(dialog.locator("pre")).not.toContainText("private observation");
  await dialog.getByRole("checkbox").check();
  const text = await dialog.locator("pre").textContent();
  expect(text).toContain("private observation");
  await dialog.getByText("Copy text").click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(text);
  await page.getByRole("button", { name: "Export JSON" }).click();
  const json = await dialog.locator("pre").textContent();
  expect(json).not.toContain("private observation");
  const downloaded = page.waitForEvent("download");
  await dialog.getByText("Download JSON").click();
  const { readFile } = await import("node:fs/promises");
  expect(await readFile(await (await downloaded).path(), "utf8")).toEqual(json);
});

test("the assumed albumin label follows the calculation until manually replaced", async ({ page }) => {
  await page.goto("/tools/free-testosterone");
  await page.locator("#totalT").fill("500");
  await page.locator("#shbg").fill("35");
  await page.getByRole("button", { name: "Calculate free T" }).click();
  await expect(page.getByText("Lab snapshot added")).toBeVisible();
  await page.goto("/prep-packet");
  const sheet = page.locator(".sos-packet__print");
  await expect(sheet).toContainText("4.3 g/dL (assumed)");
  await page.getByLabel("Albumin (g/dL)").fill("4.1");
  await expect(sheet).toContainText("4.1 g/dL");
  await expect(sheet).not.toContainText("(assumed)");
  await expect(sheet).not.toContainText("Calc. free T");
});

test("note consent resets and clearing another tab invalidates every open review", async ({ page, context }) => {
  await page.goto("/prep-packet");
  const other = await context.newPage();
  await other.goto("/prep-packet");
  const dialog = page.getByRole("dialog");
  for (const button of ["Copy as plain text", "Export JSON", "Print / save as PDF"]) {
    await other.evaluate(() => localStorage.setItem("sos.log.v1", JSON.stringify({
      checkins: [{ date: "2026-01-18", notes: "private observation" }],
    })));
    await expect(page.locator(".visit-overview li").filter({ hasText: "Log" })).toContainText("Included");
    const trigger = page.getByRole("button", { name: button });
    await trigger.click();
    if (button === "Copy as plain text") {
      await dialog.getByRole("checkbox").check();
      await page.keyboard.press("Escape");
      await trigger.click();
      await expect(dialog.getByRole("checkbox")).not.toBeChecked();
      await dialog.getByRole("checkbox").check();
    }
    await other.evaluate(() => localStorage.removeItem("sos.log.v1"));
    await expect(dialog.getByRole("alert")).toContainText("changed");
    await expect(dialog.locator(".visit-preview")).toHaveCount(0);
    await expect(dialog.getByRole("button")).toHaveCount(1);
    await dialog.getByText("Cancel").click();
  }
});

test("editing a free T example cannot replace personal lab results", async ({ page }) => {
  await page.goto("/tools/free-testosterone");
  await page.locator("#totalT").fill("460");
  await page.locator("#shbg").fill("35");
  await page.getByRole("button", { name: "Calculate free T" }).click();
  await expect(page.getByText("Lab snapshot added")).toBeVisible();
  const saved = () => page.evaluate(key => localStorage.getItem(key), PACKET);
  const original = await saved();
  await page.goto("/guides/labs-and-cost/normal-total-t-low-free-t");
  await page.locator(".lab-guide__example a").click();
  await expect(page.locator("#totalT")).toHaveValue("520");
  await page.locator("#shbg").fill("42");
  await page.getByRole("button", { name: "View example result" }).click();
  await expect(page.locator(".sos-clinician-print")).toContainText("Hypothetical values");
  expect(await saved()).toEqual(original);
  await page.getByRole("button", { name: "Clear example and enter my labs" }).click();
  await expect(page.locator("#totalT")).toHaveValue("");
  await expect(page.getByRole("button", { name: "Calculate free T" })).toBeDisabled();
  expect(await saved()).toEqual(original);
});

for (const width of [320, 1440]) {
  test(`packet removals persist, preserve other sections and keep exports sparse at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/prep-packet");
    const log = JSON.stringify({ baseline: { date: "2026-01-10", shim: 15 }, checkins: [] });
    await page.evaluate(({ key, log }) => {
      localStorage.setItem("sos.log.v1", log);
      localStorage.setItem(key, JSON.stringify({
        version: 1, updatedAt: "2026-01-12", questions: [{ id: "mine", text: "Keep this question" }],
        labSnapshot: { date: "Jan 12", totalT: 520, albumin: 4.3, albuminAssumed: true, lh: "pending",
          freeT: 10, freeTPct: 2, bioavailableT: 210, bioavailableTPct: 40 },
        appointment: { situation: "Visit details", started: "", morning: "", onset: "", labsBringing: ["Panel A"] },
        medicationsHistory: { currentMeds: "Medication A", whatChanged: "", duration: "" },
      }));
    }, { key: PACKET, log });
    await page.reload();
    const button = (name: string) => page.getByRole("button", { name, exact: true });
    const snapshot = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)!), PACKET);
    await expect(button("Remove lab snapshot")).toBeVisible();
    await expect(page.locator(".visit-overview")).toHaveCSS("background-color", "rgb(240, 233, 222)");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await button("Remove LH (mIU/mL)").click();
    expect((await snapshot()).labSnapshot.freeT).toBe(10);
    await button("Remove calculated free T").click();
    expect((await snapshot()).labSnapshot).not.toHaveProperty("freeTPct");
    await button("Remove Albumin (g/dL)").click();
    expect((await snapshot()).labSnapshot).toEqual({ date: "Jan 12", totalT: 520 });
    page.once("dialog", dialog => dialog.dismiss());
    await button("Remove lab snapshot").click();
    expect((await snapshot()).labSnapshot.totalT).toBe(520);
    for (const label of ["lab snapshot", "medications and history", "appointment notes and report list"]) {
      page.once("dialog", dialog => dialog.accept());
      await button("Remove " + label).click();
      if (label === "lab snapshot") await expect(page.locator(".sos-packet__print")).toContainText("Panel A");
    }
    await page.reload();
    await expect(page.locator(".sos-packet__qs textarea").first()).toHaveValue("Keep this question");
    expect(await page.evaluate(() => localStorage.getItem("sos.log.v1"))).toBe(log);
    const dialog = page.getByRole("dialog");
    for (const name of ["Print / save as PDF", "Copy as plain text", "Export JSON"]) {
      await button(name).click();
      const preview = dialog.locator(".visit-preview");
      await expect(preview).toContainText("Keep this question");
      await expect(preview).not.toContainText(/Visit details|Medication A|Panel A|Not recorded yet|labSnapshot|medicationsHistory|appointment|LAB SNAPSHOT|Currently taking|Onset · morning/);
      await button("Cancel").click();
    }
  });
}
