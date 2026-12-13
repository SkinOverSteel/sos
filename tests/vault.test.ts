import test from "node:test";
import assert from "node:assert/strict";
import { checkHandle, suggestHandle, HANDLE_RE } from "../src/lib/vault/handle.ts";
import { entitlementFromSubscription, hasVaultAccess } from "../src/lib/vault/entitlement.ts";
import { buildOutbound, isAllowedReturn, parseInbound, relayEmail, sign, verify } from "../src/lib/vault/discourse.ts";
import { parseLabs, planImport, weeksSince, isIsoDate } from "../src/lib/vault/protocol-model.ts";
import type { Log } from "../src/lib/log.ts";

/* ---- handles ---- */

test("handles: normalized, validated, reserved names refused", () => {
  assert.deepEqual(checkHandle("  Quiet Harbor "), { ok: true, handle: "quiet-harbor" });
  assert.equal(checkHandle("ab").ok, false);
  assert.equal(checkHandle("-lead").ok, false);
  assert.equal(checkHandle("has@email.com").ok, false);
  assert.equal(checkHandle("Admin").ok, false);
  assert.equal(checkHandle("sky_n_over_steel").ok, true);
  assert.equal(checkHandle("skin-over-steel").ok, false);
  assert.equal(checkHandle("call5551234567").ok, false);
});

test("handles: suggestions always pass validation", () => {
  let seed = 1;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 500; i++) {
    const h = suggestHandle(rand);
    assert.match(h, HANDLE_RE);
    assert.equal(checkHandle(h).ok, true, h);
  }
});

/* ---- entitlements ---- */

test("entitlement: active and trialing grant access; canceled and none don't", () => {
  const now = new Date("2026-12-13T00:00:00Z");
  const future = new Date("2027-01-13T00:00:00Z");
  const past = new Date("2026-12-01T00:00:00Z");
  assert.equal(hasVaultAccess({ status: "active", currentPeriodEnd: future }, now), true);
  assert.equal(hasVaultAccess({ status: "trialing", currentPeriodEnd: null }, now), true);
  assert.equal(hasVaultAccess({ status: "past_due", currentPeriodEnd: future }, now), true);
  assert.equal(hasVaultAccess({ status: "past_due", currentPeriodEnd: past }, now), false);
  for (const status of ["canceled", "unpaid", "incomplete", "incomplete_expired", "paused", "none"]) {
    assert.equal(hasVaultAccess({ status, currentPeriodEnd: future }, now), false, status);
  }
  assert.equal(hasVaultAccess(null, now), false);
});

test("entitlement: maps a subscription, period end from its items", () => {
  const e = entitlementFromSubscription({
    id: "sub_1",
    status: "active",
    customer: { id: "cus_1" },
    items: { data: [{ current_period_end: 1_800_000_000 }, { current_period_end: 1_790_000_000 }] },
  });
  assert.deepEqual(e, {
    stripeCustomerId: "cus_1",
    stripeSubscriptionId: "sub_1",
    status: "active",
    currentPeriodEnd: new Date(1_800_000_000 * 1000),
  });
});

/* ---- DiscourseConnect ---- */

const SECRET = "d836444a9e4084d5b224a60c208dce14";

test("discourse: verifies inbound signature, rejects tampering", () => {
  const sso = Buffer.from("nonce=cb68251eefb5211e58c00ff1395f0c0b&return_sso_url=https%3A%2F%2Fforum.example%2Fsession%2Fsso_login").toString("base64");
  const sig = sign(sso, SECRET);
  assert.equal(verify(sso, sig, SECRET), true);
  assert.equal(verify(sso, sig, "wrong"), false);
  assert.equal(verify(sso + "x", sig, SECRET), false);
  assert.equal(verify(sso, "not-hex", SECRET), false);
  assert.deepEqual(parseInbound(sso), {
    nonce: "cb68251eefb5211e58c00ff1395f0c0b",
    returnSsoUrl: "https://forum.example/session/sso_login",
  });
});

test("discourse: outbound carries handle and opaque id only, signed", () => {
  const { sso, sig } = buildOutbound({ nonce: "n1", userId: "u-123", handle: "quiet-harbor-42" }, SECRET);
  assert.equal(verify(sso, sig, SECRET), true);
  const p = new URLSearchParams(Buffer.from(sso, "base64").toString("utf8"));
  assert.equal(p.get("nonce"), "n1");
  assert.equal(p.get("external_id"), "u-123");
  assert.equal(p.get("username"), "quiet-harbor-42");
  assert.equal(p.get("name"), "quiet-harbor-42");
  assert.equal(p.get("email"), relayEmail("u-123"));
  assert.match(p.get("email")!, /\.invalid$/);
  assert.equal(p.get("require_activation"), "false");
});

test("discourse: return URL must be the configured forum over https", () => {
  assert.equal(isAllowedReturn("https://forum.example/session/sso_login", "https://forum.example"), true);
  assert.equal(isAllowedReturn("https://evil.example/session/sso_login", "https://forum.example"), false);
  assert.equal(isAllowedReturn("http://forum.example/x", "http://forum.example"), false);
  assert.equal(isAllowedReturn("not a url", "https://forum.example"), false);
});

/* ---- protocol model / Save to Vault ---- */

const baseLog = (): Log => ({
  version: 1,
  createdAt: "2026-09-01T12:00:00.000Z",
  updatedAt: "2026-10-01T12:00:00.000Z",
  baseline: { date: "2026-09-01", shim: 14, notes: "Lipids borderline." },
  intervention: {
    category: "pde5",
    name: "Tadalafil",
    regimen: "As written on my prescription",
    prescriber: "Dr. Urology clinic",
    started: "2026-09-03",
  },
  checkins: [
    { id: "a", date: "2026-09-03", firmness: 2, confidence: 2, sideEffects: "", notes: "" },
    { id: "b", date: "2026-09-10", firmness: 3, confidence: 3, sideEffects: "headache", notes: "ok" },
    { id: "c", date: "2026-09-01", firmness: 2, confidence: 1, sideEffects: "", notes: "before start" },
  ],
  outcome: { date: "2026-10-01", result: "improved", shim: 19, summary: "Better." },
});

test("planImport: maps every field, intervention text verbatim without labels", () => {
  const plan = planImport(baseLog());
  assert.deepEqual(plan.protocol, {
    title: "Tadalafil",
    goal: "",
    status: "closed",
    startedAt: "2026-09-03",
    interventionCategory: "pde5",
    interventionText: "Tadalafil\nAs written on my prescription\nDr. Urology clinic",
  });
  assert.deepEqual(plan.baseline, { date: "2026-09-01", labs: [], iief5: 14, notes: "Lipids borderline." });
  assert.deepEqual(plan.checkIns.map((c) => c.week), [1, 2, 0]);
  assert.deepEqual(plan.checkIns[1].metrics, { firmness: 3, confidence: 3, sideEffects: "headache" });
  assert.deepEqual(plan.outcome, { date: "2026-10-01", result: "improved", iief5: 19, summary: "Better.", labs: [] });
});

test("planImport: baseline-only log becomes a baseline protocol", () => {
  const log = { ...baseLog(), intervention: null, checkins: [], outcome: null };
  const plan = planImport(log);
  assert.equal(plan.protocol.status, "baseline");
  assert.equal(plan.protocol.title, "Imported log");
  assert.equal(plan.protocol.interventionText, "");
  assert.equal(plan.protocol.interventionCategory, null);
  assert.equal(plan.outcome, null);
});

test("planImport: bad dates fall back to creation day instead of dropping entries", () => {
  const log = baseLog();
  log.checkins = [{ id: "x", date: "garbage", firmness: 4, confidence: 4, sideEffects: "", notes: "" }];
  const plan = planImport(log);
  assert.equal(plan.checkIns.length, 1);
  assert.equal(plan.checkIns[0].date, "2026-09-01");
});

test("vault model never introduces a dose field", () => {
  const plan = planImport(baseLog());
  const keys = JSON.stringify(plan).match(/"(\w+)":/g)!.map((k) => k.slice(1, -2).toLowerCase());
  for (const k of keys) assert.doesNotMatch(k, /dose|dosing|mg|unit_?dose|frequency|titrat|regimen/, k);
});

test("weeksSince and ISO date validation", () => {
  assert.equal(weeksSince(null, "2026-09-10"), 0);
  assert.equal(weeksSince("2026-09-03", "2026-09-03"), 1);
  assert.equal(weeksSince("2026-09-03", "2026-09-09"), 1);
  assert.equal(weeksSince("2026-09-03", "2026-09-10"), 2);
  assert.equal(weeksSince("2026-09-03", "2026-09-01"), 0);
  assert.equal(isIsoDate("2026-02-30"), false);
  assert.equal(isIsoDate("2026-02-28"), true);
});

test("parseLabs keeps typed values as strings and drops blank rows", () => {
  const labs = parseLabs([
    { name: "Total T", value: "<300", unit: "ng/dL", date: "2026-09-01" },
    { name: "", value: "", unit: "", date: "" },
    { name: "LH", value: "4.1", unit: "", date: "not-a-date" },
    "junk",
  ]);
  assert.deepEqual(labs, [
    { name: "Total T", value: "<300", unit: "ng/dL", date: "2026-09-01" },
    { name: "LH", value: "4.1", unit: "", date: "" },
  ]);
});
