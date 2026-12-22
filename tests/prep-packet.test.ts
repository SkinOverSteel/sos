import test from "node:test";
import assert from "node:assert/strict";
import {
  createEmptyPacket,
  compareLogScores,
  getSeededQuestions,
  getSmartPrompts,
  isSiteStorageKey,
  packetToPlainText,
  parsePacket,
  summarizeLog,
  type ClinicianPrepPacket,
} from "../src/lib/prep-packet.ts";

const base = (): ClinicianPrepPacket => createEmptyPacket();

test("packet and Log readers agree on whole SHIM scores from 5 through 25", () => {
  for (const score of [4, 5, 10.5, 25, 26, "15", null]) {
    const symptomBaseline = { score, severity: "recorded", date: "2026-01-01" };
    const packet = parsePacket(JSON.stringify({ ...base(), symptomBaseline }));
    const log = summarizeLog({ baseline: { date: symptomBaseline.date, shim: score } });
    const valid = score === 5 || score === 25;
    assert.equal(packet !== null, valid, JSON.stringify(score));
    // An empty Log score is allowed. A saved packet baseline needs a score.
    assert.equal(log !== null, valid || score === null, JSON.stringify(score));
  }
});

test("packet parsing distinguishes a new device from invalid or newer saved data", () => {
  assert.equal(parsePacket(null)?.version, 1);
  assert.equal(parsePacket(undefined), null);
  assert.equal(parsePacket("{"), null);
  const packet = { ...base(), labSnapshot: { date: "2026-01-01", totalT: 12, totalTUnit: "nmol/L" } };
  assert.deepEqual(parsePacket(JSON.stringify(packet)), packet);
  for (const invalid of [
    { version: 2 },
    { labSnapshot: { ...packet.labSnapshot, totalTUnit: "mg" } },
    { labSnapshot: { ...packet.labSnapshot, totalT: "12" } },
    { questions: [{ id: "1" }] },
    { appointment: { situation: "", started: "", onset: "", morning: "", labsBringing: [false] } },
  ]) {
    assert.equal(parsePacket(JSON.stringify({ ...packet, ...invalid })), null);
  }
});

// Language that would make a generated item diagnostic or prescriptive.
const FORBIDDEN = /\byou have\b|\byou need\b|\bdiagnos(is|ed)\b(?! and)|\bhypogonad|\bstart (taking|trt)|\bdose of\b|\bmg\b|\bcure\b|\bperformance\b/i;

function allText(p: ClinicianPrepPacket) {
  return [
    ...getSmartPrompts(p).map((x) => `${x.title} ${x.body}`),
    ...getSeededQuestions(p, { checkInCount: 3, interventionName: "Tadalafil" }).map((q) => q.text),
  ];
}

test("empty packet: neutral baseline prompts and a closing question", () => {
  const p = base();
  assert.deepEqual(getSmartPrompts(p).map((x) => x.id), ["no-labs-yet"]);
  assert.deepEqual(getSeededQuestions(p).map((q) => q.id), ["q-next-step"]);
});

test("in-range total with low calculated free T raises the SHBG question", () => {
  const p = { ...base(), labSnapshot: { totalT: 520, totalTUnit: "ng/dL" as const, shbg: 68, freeT: 5.9, date: "x" } };
  const ids = getSeededQuestions(p).map((q) => q.id);
  assert.ok(ids.includes("q-shbg-drivers"));
  assert.ok(!ids.includes("q-shbg"), "SHBG question not duplicated");
  assert.ok(getSmartPrompts(p).some((x) => x.id === "elevated-shbg"));
});

test("nmol/L totals are converted before comparison", () => {
  const p = { ...base(), labSnapshot: { totalT: 9, totalTUnit: "nmol/L" as const, date: "x" } }; // ≈ 260 ng/dL
  assert.ok(getSeededQuestions(p).some((q) => q.id === "q-repeat-draw"));
});

test("SHIM ≤ 16 adds vascular/metabolic context; the score is quoted, not judged", () => {
  const p = { ...base(), symptomBaseline: { score: 14, severity: "mild to moderate", date: "Nov 1, 2026" } };
  const qs = getSeededQuestions(p);
  assert.match(qs[0].text, /14 of 25/);
  assert.ok(qs.some((q) => q.id === "q-vascular-metabolic"));
});

test("cost, meds, morning, and log entries each produce one neutral question", () => {
  const p: ClinicianPrepPacket = {
    ...base(),
    costEstimate: { mode: "ED · Sildenafil", channel: "Pharmacy + discount card", annualTotal: 900, monthlyTotal: 75, date: "x" },
    medicationsHistory: { whatChanged: "", currentMeds: "lisinopril", duration: "" },
    appointment: { situation: "", started: "", onset: "", morning: "Fewer than before", labsBringing: [] },
  };
  const ids = getSeededQuestions(p, { checkInCount: 1 }).map((q) => q.id);
  for (const id of ["q-cost", "q-meds", "q-morning", "q-log"]) assert.ok(ids.includes(id), id);
  assert.match(getSeededQuestions(p, { checkInCount: 1 }).find((q) => q.id === "q-log")!.text, /1 weekly check-in logged/);
});

test("no generated text is diagnostic or prescriptive", () => {
  const packets: ClinicianPrepPacket[] = [
    base(),
    { ...base(), labSnapshot: { totalT: 200, shbg: 80, freeT: 3, hba1c: "6.1", date: "x" }, symptomBaseline: { score: 7, severity: "severe", date: "x" } },
    { ...base(), labSnapshot: { totalT: 700, freeT: 14, date: "x" }, symptomBaseline: { score: 24, severity: "none", date: "x" } },
  ];
  for (const p of packets) for (const t of allText(p)) assert.doesNotMatch(t, FORBIDDEN, t);
});

test("malformed lab inputs do not throw and do not trigger thresholds", () => {
  const p = { ...base(), labSnapshot: { totalT: Number.NaN, hba1c: "pending", date: "x" } };
  assert.doesNotThrow(() => getSmartPrompts(p));
  assert.deepEqual(getSmartPrompts(p).map((x) => x.id), []);
});

test("summarizeLog reads The Log's real shape (checkins, not checkIns)", () => {
  const s = summarizeLog({
    version: 1,
    baseline: { date: "2026-09-01", shim: 15, notes: "" },
    intervention: { name: "Tadalafil 5", category: "pde5" },
    checkins: [
      { id: "b", date: "2026-09-15", firmness: 4, confidence: 4, sideEffects: "headache", notes: "" },
      { id: "a", date: "2026-09-08", firmness: 3, confidence: 3, sideEffects: "", notes: "first week" },
    ],
    outcome: null,
  });
  assert.equal(s?.checkInCount, 2);
  assert.equal(s?.latestDate, "2026-09-15", "latest by date, not array order");
  assert.equal(s?.latestSideEffects, "headache");
  assert.equal(s?.interventionName, "Tadalafil 5");
  assert.equal(s?.baselineShim, 15);
});

test("summarizeLog fallbacks", () => {
  assert.equal(summarizeLog(null), null);
  assert.equal(summarizeLog("x"), null);
  assert.equal(summarizeLog({}), null);
  assert.equal(summarizeLog({ checkins: "nope" }), null);
  assert.equal(summarizeLog({ checkins: [null] }), null);
  assert.equal(summarizeLog({ intervention: { name: {} } }), null);
});

test("clear-all key matcher covers the site's prefixes only", () => {
  for (const k of ["sos_clinician_packet_v1", "sos.log.v1", "sos.nearme.account", "sos.future"]) assert.ok(isSiteStorageKey(k), k);
  for (const k of ["theme", "sosx", "ph_session", "SOS.log"]) assert.ok(!isSiteStorageKey(k), k);
});

test("plain-text export includes every section that has data", () => {
  const p: ClinicianPrepPacket = {
    ...base(),
    symptomBaseline: { score: 18, severity: "mild", date: "Nov 1" },
    appointment: { situation: "Harder to keep", started: "a year ago", onset: "Gradual", morning: "Still there", labsBringing: ["SHBG"] },
    costEstimate: { mode: "ED · Sildenafil", channel: "Telehealth-bundled per dose", annualTotal: 1200, monthlyTotal: 100, date: "Nov 2" },
    questions: [{ id: "1", text: "What next?" }],
  };
  const txt = packetToPlainText(p, { checkInCount: 2, interventionName: "Tadalafil" });
  for (const s of ["18/25", "Harder to keep", "Gradual onset", "SHBG", "~$100/mo", "Tadalafil", "1. What next?"]) {
    assert.ok(txt.includes(s), s);
  }
});

test("only chronological paired Log scores can show change", () => {
  const pair = { baselineShim: 15, baselineDate: "2026-01-02", outcomeShim: 19, outcomeDate: "2026-03-02", checkInCount: 1 };
  assert.match(compareLogScores(pair)!.description, /\+4 points/);
  assert.match(compareLogScores({ ...pair, outcomeShim: 14 })!.description, /-1 point\./);
  for (const patch of [
    { outcomeShim: null, latestFirmness: 5 }, { baselineShim: 4 }, { outcomeShim: 26 },
    { outcomeShim: 18.5 }, { baselineDate: pair.outcomeDate }, { outcomeDate: "2026-02-30" },
    { outcomeDate: "2025-12-01" },
  ]) assert.equal(compareLogScores({ ...pair, ...patch }), null);
});

test("the visit text distinguishes assumed inputs, units and pending labs", () => {
  const text = packetToPlainText({ ...base(), labSnapshot: {
    date: "2026-03-01", albumin: 4.3, albuminAssumed: true, lh: "5", hba1c: "pending", hsCrp: "2 mg/L",
  } }, null);
  assert.match(text, /4\.3 g\/dL \(assumed\)/);
  assert.match(text, /LH: 5 mIU\/mL/);
  assert.match(text, /HbA1c: pending\n/);
  assert.match(text, /hs-CRP: 2 mg\/L\n/);
});

test("plain text requires explicit permission for each copy of the latest note", () => {
  const log = { checkInCount: 1, latestNotes: "personal note", latestSideEffects: "headache" };
  assert.match(packetToPlainText(base(), log, { includeLatestNote: true }), /personal note/);
  const ordinary = packetToPlainText(base(), log);
  assert.doesNotMatch(ordinary, /personal note/);
  assert.match(ordinary, /headache/);
});

test("timeline history does not expand the clipboard summary or carry check-in notes", () => {
  const log = summarizeLog({
    intervention: { name: "Example", started: "2026-10-01" },
    checkins: [
      { date: "2026-10-15", notes: "personal", sideEffects: "latest observation" },
      { date: "2026-10-08", notes: "private", sideEffects: "earlier observation" },
    ],
  });
  assert.equal(log?.started, "2026-10-01");
  assert.deepEqual(log?.observations?.map(item => item.date), ["2026-10-08", "2026-10-15"]);
  assert.doesNotMatch(JSON.stringify(log?.observations), /personal|private/);
  const text = packetToPlainText(base(), log);
  assert.match(text, /latest observation/);
  assert.doesNotMatch(text, /earlier observation|personal|private/);
});

test("the text export preserves cost example attribution", () => {
  const packet: ClinicianPrepPacket = {
    ...base(),
    costEstimate: { example: true, mode: "ED", channel: "Retail", annualTotal: 240, monthlyTotal: 20, date: "Nov 2" },
  };
  assert.match(packetToPlainText(packet, null), /HYPOTHETICAL EXAMPLE/);
});
