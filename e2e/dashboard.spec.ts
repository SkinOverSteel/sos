import { expect, test } from "@playwright/test";

test("lab comparisons group units, persist and require consent for the sheet",async ({page})=>{
  await page.setViewportSize({width:320,height:780});
  await page.goto("/log");
  await page.getByRole("button",{name:"Start a log"}).click();
  const panel = page.locator(".log-dashboard");
  await panel.getByText("Lab history",{exact:false}).first().click();
  for(const [day,value,measure] of [["2025-02-01","520","total"],["2025-01-01","450","total"],["2025-03-01","17.5","totalSI"]]){
    await panel.getByLabel("Test and units").selectOption(measure);
    await panel.getByLabel("Day on report").fill(day);
    await panel.getByLabel("Lab value").fill(value);
    await panel.getByRole("button",{name:"Add reading"}).click();
  }
  await expect(panel.locator(".log-pairs b")).toHaveText(["17.5","450","520"]);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  const report = page.locator("#log-report");
  await expect(report).not.toContainText("520");
  await panel.getByRole("checkbox").check();
  await panel.getByRole("button",{name:"90 days"}).click();
  await expect(report).toContainText("90-day review");
  await expect(report).toContainText("520");
  await page.reload();
  await expect(panel).toContainText("3 readings");
  await expect(report).not.toContainText("520");
  await panel.getByText(/Lab history/).first().click();
  await panel.getByText("All readings and corrections").click();
  await panel.getByRole("button",{name:"Remove reading"}).first().click();
  await expect(panel.locator(".log-pairs b")).toHaveText(["450","520"]);
});

test("a correction can be cancelled and saving clears report consent",async ({page})=>{
  await page.goto("/log");
  await page.getByRole("button",{name:"Start a log"}).click();
  const panel = page.locator(".log-dashboard");
  const press = (name:string) => panel.getByRole("button",{name,exact:true}).click();
  await panel.getByText(/Lab history/).first().click();
  await panel.getByLabel("Day on report").fill("2025-02-02");
  const field = panel.getByLabel("Lab value");
  await field.fill("512");
  await press("Add reading");
  await panel.getByRole("checkbox").check();
  await panel.getByText("All readings and corrections").click();
  await press("Edit reading");
  await expect(field).toBeFocused();
  await field.fill("521");
  await press("Cancel edit");
  await expect(panel.locator(".log-pairs b")).toHaveText("512");
  await press("Edit reading");
  await field.fill("521");
  await press("Save correction");
  await expect(panel.getByRole("checkbox")).not.toBeChecked();
  await expect(page.locator("#log-report .log-pairs")).toHaveCount(0);
  await page.reload();
  await expect(panel.locator(".log-pairs b")).toHaveText(["521"]);
});
