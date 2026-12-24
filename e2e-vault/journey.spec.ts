import { existsSync, readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { expect, test, type Browser, type Page } from "@playwright/test";

// Letters only: a handle with seven digits in a row is refused as a phone number.
const run = randomUUID().slice(0, 8).replace(/\d/g, (d) => "ghijklmnop"[Number(d)]);
// Each visitor gets a fresh address, or the 10-per-hour IP limit stops a second run.
const visit = (browser: Browser) =>
  browser.newContext({ extraHTTPHeaders: { "x-forwarded-for": `visitor-${randomUUID()}` } }).then((c) => c.newPage());
const address = (name: string) => `${name}-${run}@example.test`;

function mails(to: string) {
  const file = process.env.MAIL_LOG!;
  if (!existsSync(file)) return [];
  return readFileSync(file, "utf8").split("\n").filter(Boolean)
    .map((line) => JSON.parse(line) as { to: string; subject: string; text: string })
    .filter((mail) => mail.to === to);
}
const linkIn = (to: string) => mails(to).at(-1)!.text.match(/http\S+/)![0];

async function requestLink(page: Page, email: string) {
  await page.goto("/vault/sign-in");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Email me a sign-in link" }).click();
}

async function follow(page: Page, link: string) {
  await page.goto(link);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
}

async function join(browser: Browser, name: string) {
  const page = await visit(browser);
  await requestLink(page, address(name));
  await expect(page.getByRole("heading", { name: "Link sent" })).toBeVisible();
  await follow(page, linkIn(address(name)));
  await page.getByLabel("Handle").fill(`${name}-${run}`);
  await page.getByRole("button", { name: "Use this handle" }).click();
  await expect(page.getByRole("heading", { name: "The Log, kept with your account" })).toBeVisible();
  return page;
}

test("the email is discreet, survives a link scanner and works once", async ({ request, browser }) => {
  const page = await visit(browser);
  const email = address("scan");
  await requestLink(page, email);
  await expect(page).toHaveURL(/\/vault\/sign-in\?sent=1$/);
  const [mail] = mails(email);
  expect(mail.subject + mail.text.replace(/http\S+/, "")).not.toMatch(/vault|steel|sexual|erect/i);

  const link = linkIn(email);
  await request.head(link);
  await request.get(link);
  await follow(page, link);
  await expect(page.getByRole("heading", { name: "Pick a handle" })).toBeVisible();

  const second = await visit(browser);
  await follow(second, link);
  await expect(second.getByText("already used")).toBeVisible();
});

test("mail goes out only through the throttled form", async ({ request, browser }) => {
  const page = await visit(browser);
  const email = address("flood");
  for (let i = 0; i < 5; i++) {
    await requestLink(page, email);
    // Over the limit looks the same as under it.
    await expect(page).toHaveURL(/\/vault\/sign-in\?sent=1$/);
  }
  expect(mails(email)).toHaveLength(3);
  const direct = await request.post("/api/auth/signin/resend", { form: { email: address("direct") } });
  expect(direct.status()).toBe(405);
  expect(mails(address("direct"))).toHaveLength(0);
});

test("a failed send says so", async ({ browser }) => {
  const page = await visit(browser);
  await requestLink(page, address("bounce"));
  await expect(page.getByText("We couldn't send the link")).toBeVisible();
});

test("a member keeps, exports and deletes a record nobody else can open", async ({ browser }) => {
  const page = await join(browser, "one");
  const other = await join(browser, "two");

  await other.goto("/vault/account");
  await other.getByLabel("New handle").fill(`one-${run}`);
  await other.getByRole("button", { name: "Change handle" }).click();
  await expect(other.getByText("That handle is taken.")).toBeVisible();

  await page.getByLabel("Title").fill("Spring trial");
  await page.getByRole("button", { name: "Start protocol" }).click();
  await expect(page).toHaveURL(/\/vault\/protocols\//);
  const record = page.url();

  await page.getByRole("group", { name: "Hard enough for penetration" }).getByRole("button", { name: "3" }).click();
  await page.getByRole("group", { name: "Confidence" }).getByRole("button", { name: "4" }).click();
  await page.locator("#ci-date").fill("2026-06-15");
  await page.getByRole("button", { name: "Add check-in" }).click();
  await expect(page.getByRole("cell", { name: "2026-06-15", exact: true })).toBeVisible();

  // Moving the start date recomputes the check-in's week in SQL.
  await page.getByLabel("Started").fill("2026-06-01");
  await page.getByLabel("Intervention, in your words").fill("As written by my prescriber");
  await page.getByRole("button", { name: "Save protocol" }).click();
  await expect(page.getByRole("row", { name: /^3 2026-06-15/ })).toBeVisible();

  await page.getByLabel("Result", { exact: true }).selectOption("improved");
  await page.getByRole("button", { name: "Close protocol with this outcome" }).click();
  await expect(page.getByRole("button", { name: "Update outcome" })).toBeVisible();

  const pdf = await page.request.get(record + "/pdf");
  expect(pdf.headers()["content-type"]).toBe("application/pdf");
  expect((await other.request.get(record + "/pdf")).status()).toBe(404);
  expect((await other.request.get(record)).status()).toBe(404);

  const data = await (await page.request.get("/vault/account/export")).json();
  expect(data.membership.tier).toBe("founding");
  expect(data.protocols[0].checkIns).toHaveLength(1);

  await page.goto("/vault/account");
  await page.locator("#del-confirm").fill(`one-${run}`);
  await page.getByRole("button", { name: "Delete my account and all records" }).click();
  await expect(page.getByText("Your account and every record in it have been deleted.")).toBeVisible();
  await page.goto(record);
  await expect(page).toHaveURL(/\/vault(\/sign-in)?(\?|$)/);

  const sql = postgres(process.env.VAULT_TEST_DATABASE_URL!);
  try {
    const id = record.split("/").pop()!;
    const [left] = await sql`SELECT
      (SELECT count(*)::int FROM vault.users WHERE email = ${address("one")}) AS users,
      (SELECT count(*)::int FROM vault.protocols WHERE id = ${id}) AS protocols,
      (SELECT count(*)::int FROM vault.check_ins WHERE protocol_id = ${id}) AS checks,
      (SELECT count(*)::int FROM vault.verification_tokens WHERE identifier = ${address("one")}) AS tokens`;
    expect(left).toEqual({ users: 0, protocols: 0, checks: 0, tokens: 0 });
  } finally {
    await sql.end();
  }
});

test("a browser log moves into the account and leaves the browser", async ({ browser }) => {
  const page = await join(browser, "mover");
  const log = {
    version: 1, createdAt: "2026-05-01T08:00:00.000Z", updatedAt: "2026-05-15T08:00:00.000Z",
    baseline: { date: "2026-05-01", shim: 10, notes: "start" },
    intervention: { category: "lifestyle", name: "Walking", regimen: "", prescriber: "", started: "2026-05-02" },
    checkins: [{ id: "c1", date: "2026-05-09", firmness: 2, confidence: 2, sideEffects: "", notes: "" }],
    outcome: null,
  };
  await page.evaluate((json) => localStorage.setItem("sos.log.v1", json), JSON.stringify(log));
  await page.goto("/vault/import");
  await page.getByRole("button", { name: "Save to Vault" }).click();
  await expect(page.getByText("Saved to your Vault.")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("sos.log.v1"))).toBeNull();
  await page.getByRole("link", { name: "Open the protocol" }).click();
  await expect(page.getByRole("cell", { name: "2026-05-09", exact: true })).toBeVisible();
});

test("signing out everywhere ends the other session", async ({ browser }) => {
  const page = await join(browser, "roam");
  const phone = await visit(browser);
  await requestLink(phone, address("roam"));
  await expect(phone.getByRole("heading", { name: "Link sent" })).toBeVisible();
  await follow(phone, linkIn(address("roam")));
  await expect(phone.getByRole("heading", { name: "The Log, kept with your account" })).toBeVisible();
  await page.goto("/vault/account");
  await page.getByRole("button", { name: "Sign out everywhere" }).click();
  await expect(page).toHaveURL(/\/vault\/sign-in/);
  await phone.goto("/vault/account");
  await expect(phone).toHaveURL(/\/vault\/sign-in/);
});

test("a database failure logs no member data", async ({ browser }) => {
  const page = await join(browser, "fault");
  await page.getByLabel("Title").fill("Fault trial");
  await page.getByRole("button", { name: "Start protocol" }).click();
  await expect(page).toHaveURL(/\/vault\/protocols\//);
  const secret = `private-note-${run}`;
  const sql = postgres(process.env.VAULT_TEST_DATABASE_URL!);
  try {
    await sql`ALTER TABLE vault.baselines RENAME TO baselines_away`;
    await page.getByLabel(/^Notes: history/).fill(secret);
    await page.getByRole("button", { name: "Save baseline" }).click();
    await expect.poll(() => readFileSync(process.env.SERVER_LOG!, "utf8")).toContain("Database query failed (42P01)");
  } finally {
    await sql`ALTER TABLE vault.baselines_away RENAME TO baselines`;
    await sql.end();
  }
  const log = readFileSync(process.env.SERVER_LOG!, "utf8");
  expect(log).not.toContain(secret);
  expect(log).not.toContain("@example.test");
});
