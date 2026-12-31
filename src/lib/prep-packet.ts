import * as z from "zod/mini";

export const PREP_PACKET_STORAGE_KEY = "sos_clinician_packet_v1";
const PACKET_EVENT = "sos:prep-packet-updated";

export type SymptomBaseline = {
  score: number;
  severity: string;
  date: string;
};

export type LabSnapshot = {
  totalT?: number;
  totalTUnit?: "ng/dL" | "nmol/L";
  shbg?: number;
  albumin?: number;
  albuminAssumed?: boolean;
  freeT?: number;
  bioavailableT?: number;
  freeTPct?: number;
  bioavailableTPct?: number;
  lh?: string;
  fsh?: string;
  hba1c?: string;
  hsCrp?: string;
  fastingInsulin?: string;
  date: string;
};

export type CostEstimate = {
  example?: boolean;
  mode: string;
  channel: string;
  annualTotal: number;
  monthlyTotal: number;
  date: string;
};

export type MedicationsHistory = {
  whatChanged: string;
  currentMeds: string;
  duration: string;
  updatedAt?: string;
};

/** What the appointment worksheet holds, saved only when the member presses "Save to Prep Packet". */
export type AppointmentNotes = {
  situation: string;
  started: string;
  onset: string;
  morning: string;
  labsBringing: string[];
  updatedAt?: string;
};

export type ClinicianQuestion = {
  id: string;
  text: string;
};

export type ClinicianPrepPacket = {
  version: 1;
  updatedAt: string;
  symptomBaseline?: SymptomBaseline;
  labSnapshot?: LabSnapshot;
  costEstimate?: CostEstimate;
  medicationsHistory?: MedicationsHistory;
  appointment?: AppointmentNotes;
  questions: ClinicianQuestion[];
};

export type SmartPrompt = {
  id: string;
  title: string;
  body: string;
};

export function createEmptyPacket(): ClinicianPrepPacket {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    questions: [],
  };
}

// Never replace an unreadable or newer packet with a blank one on the next edit.
// Shared by the calculators. Keep synchronous validation without bundling
// the full chainable Zod API into every tool.
const text = z.string();
const value = z.optional(z.number());
const shimScore = z.int().check(z.gte(5), z.lte(25));
const optionalText = z.optional(text);
const flag = z.optional(z.boolean());
const packetSchema = z.object({
  version: z.literal(1),
  updatedAt: text,
  questions: z.array(z.object({ id: text, text })),
  symptomBaseline: z.optional(z.object({
    score: shimScore,
    severity: text,
    date: text,
  })),
  labSnapshot: z.optional(z.object({
    date: text,
    totalT: value,
    totalTUnit: z.optional(z.enum(["ng/dL", "nmol/L"])),
    shbg: value,
    albumin: value,
    albuminAssumed: flag,
    freeT: value,
    bioavailableT: value,
    freeTPct: value,
    bioavailableTPct: value,
    lh: optionalText,
    fsh: optionalText,
    hba1c: optionalText,
    hsCrp: optionalText,
    fastingInsulin: optionalText,
  })),
  costEstimate: z.optional(z.object({
    example: flag,
    mode: text,
    channel: text,
    annualTotal: z.number(),
    monthlyTotal: z.number(),
    date: text,
  })),
  medicationsHistory: z.optional(z.object({
    whatChanged: text, currentMeds: text, duration: text, updatedAt: optionalText,
  })),
  appointment: z.optional(z.object({
    situation: text, started: text, onset: text, morning: text, labsBringing: z.array(text), updatedAt: optionalText,
  })),
});

// null means absent. undefined means storage could not be read.
export function packetRaw(): string | null | undefined {
  try {
    return window.localStorage.getItem(PREP_PACKET_STORAGE_KEY);
  } catch {
    return undefined;
  }
}

export function parsePacket(raw: string | null | undefined): ClinicianPrepPacket | null {
  if (raw === null) return createEmptyPacket();
  if (raw === undefined) return null;
  try {
    const parsed = JSON.parse(raw);
    return packetSchema.safeParse(parsed).success ? parsed : null;
  } catch {
    return null;
  }
}

export function savePacket(packet: ClinicianPrepPacket): boolean {
  if (typeof window === "undefined") return false;
  try {
    const next: ClinicianPrepPacket = {
      ...packet,
      version: 1,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(PREP_PACKET_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(PACKET_EVENT, { detail: next }));
    return true;
  } catch {
    return false;
  }
}

export function updatePacket(
  updater: (prev: ClinicianPrepPacket) => ClinicianPrepPacket
): ClinicianPrepPacket | null {
  const current = parsePacket(packetRaw());
  if (!current) return null;
  const next = updater(current);
  return savePacket(next) ? next : null;
}

export function clearPacket(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PREP_PACKET_STORAGE_KEY);
    window.dispatchEvent(
      new CustomEvent(PACKET_EVENT, { detail: createEmptyPacket() })
    );
  } catch {
    // Ignore
  }
}

/**
 * Every key this site writes to browser storage. "Clear all local data" removes
 * all of them, in both localStorage and sessionStorage, plus any stray key with
 * the site's prefixes, so nothing the tools saved survives.
 */
export const LOCAL_DATA_KEYS = [
  PREP_PACKET_STORAGE_KEY,
  "sos.log.v1",
  "sos.nearme.account",
] as const;

export function isSiteStorageKey(key: string): boolean {
  return key.startsWith("sos.") || key.startsWith("sos_");
}

export function clearAllLocalData(): boolean {
  if (typeof window === "undefined") return false;
  let complete = true;
  for (const name of ["localStorage", "sessionStorage"] as const) {
    try {
      const store = window[name];
      const keys = new Set<string>(LOCAL_DATA_KEYS);
      for (let i = 0; i < store.length; i++) {
        const key = store.key(i);
        if (key && isSiteStorageKey(key)) keys.add(key);
      }
      for (const key of keys) {
        try {
          store.removeItem(key);
          if (store.getItem(key) !== null) complete = false;
        } catch {
          complete = false;
        }
      }
    } catch {
      complete = false;
    }
  }
  window.dispatchEvent(new Event(PACKET_EVENT));
  return complete;
}

export function subscribePacket(handleCustom: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handleStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === PREP_PACKET_STORAGE_KEY) handleCustom();
  };
  window.addEventListener(PACKET_EVENT, handleCustom);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener(PACKET_EVENT, handleCustom);
    window.removeEventListener("storage", handleStorage);
  };
}

/**
 * Discussion prompts and questions from the values the member entered.
 *
 * Rules (tested in tests/prep-packet.test.ts):
 * - Neutral and non-diagnostic: each item names a value and asks the clinician
 *   what it means. Never "you have", "you need", a diagnosis, a dose, or a drug
 *   to start or stop.
 * - Thresholds are commonly cited reference points, stated as context, not as
 *   cut-offs that decide anything.
 * - Pure functions of their inputs, so they can be tested without a browser.
 */
const NMOL_TO_NGDL = 28.84;

function totalNgDl(labs: LabSnapshot): number | null {
  if (typeof labs.totalT !== "number" || !Number.isFinite(labs.totalT)) return null;
  return labs.totalTUnit === "nmol/L" ? labs.totalT * NMOL_TO_NGDL : labs.totalT;
}

function numeric(v: string | undefined): number | null {
  if (!v) return null;
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : null;
}

function lowFreeWithInRangeTotal(labs: LabSnapshot | undefined): boolean {
  if (!labs) return false;
  const total = totalNgDl(labs);
  return total !== null && total >= 350 && typeof labs.freeT === "number" && labs.freeT < 6.5;
}

export function getSmartPrompts(packet: ClinicianPrepPacket): SmartPrompt[] {
  const prompts: SmartPrompt[] = [];
  const labs = packet.labSnapshot;
  const shim = packet.symptomBaseline;
  const total = labs ? totalNgDl(labs) : null;

  if (lowFreeWithInRangeTotal(labs)) {
    prompts.push({
      id: "normal-total-low-free",
      title: "Total T vs. calculated free T",
      body: "Total T sits inside common reference ranges while the calculated free T is on the low side. A question worth asking is what may be influencing SHBG (thyroid, liver, medications) and whether a measured free T is useful.",
    });
  } else if (total !== null && total < 300) {
    prompts.push({
      id: "low-total-t-confirm",
      title: "Confirming a single Total T",
      body: "Guidelines generally ask for a repeat morning draw before reading one Total T value, often with LH and FSH. Ask whether a repeat makes sense in your case.",
    });
  }

  if (labs && typeof labs.shbg === "number" && labs.shbg > 55) {
    prompts.push({
      id: "elevated-shbg",
      title: "SHBG context",
      body: "An SHBG above roughly 55 nmol/L binds more of the Total T. Ask how your clinician reads free T alongside it.",
    });
  }

  if (shim && shim.score <= 16) {
    prompts.push({
      id: "shim-workup",
      title: "Erectile function and the wider picture",
      body: "Clinicians often look at blood pressure, lipids and glucose markers alongside an IIEF-5 score in this range, because erectile function and vascular health are linked.",
    });
  }

  const a1c = numeric(labs?.hba1c);
  if (a1c !== null && a1c >= 5.7) {
    prompts.push({
      id: "a1c-context",
      title: "HbA1c context",
      body: "An HbA1c at or above 5.7% is the commonly cited reference point for further glucose review. Ask what your result means for you.",
    });
  }

  if (!labs) {
    prompts.push({
      id: "no-labs-yet",
      title: "Baseline labs",
      body: "No labs are saved here. You can ask which tests your clinician would want first, and whether a morning fasting draw matters for them.",
    });
  }

  return prompts;
}

export function getSeededQuestions(
  packet: ClinicianPrepPacket,
  log: LogSummary | null = null
): ClinicianQuestion[] {
  const qs: ClinicianQuestion[] = [];
  const labs = packet.labSnapshot;
  const shim = packet.symptomBaseline;
  const total = labs ? totalNgDl(labs) : null;

  if (shim) {
    qs.push({
      id: "q-shim",
      text: `My self-scored IIEF-5 was ${shim.score} of 25 on ${shim.date}. How do you read that alongside my history?`,
    });
  }
  if (shim && shim.score <= 16) {
    qs.push({
      id: "q-vascular-metabolic",
      text: "Are there cardiovascular or metabolic checks (blood pressure, lipids, HbA1c) you would want alongside hormone labs?",
    });
  }
  if (lowFreeWithInRangeTotal(labs)) {
    qs.push({
      id: "q-shbg-drivers",
      text: "My Total T looks in range but the calculated free T is lower. Is SHBG worth looking into, and would a measured free T help?",
    });
  } else if (total !== null && total < 300) {
    qs.push({
      id: "q-repeat-draw",
      text: "Should this Total T be repeated with a morning draw before we interpret it?",
    });
  } else if (labs && typeof labs.shbg === "number" && labs.shbg > 55) {
    qs.push({
      id: "q-shbg",
      text: "My SHBG is on the higher side. How does that change how you read my testosterone numbers?",
    });
  }
  const morning = packet.appointment?.morning;
  if (morning && /fewer|gone/i.test(morning)) {
    qs.push({
      id: "q-morning",
      text: `I noted morning erections as “${morning.toLowerCase()}”. What does that tell you, if anything?`,
    });
  }
  if (packet.medicationsHistory?.currentMeds?.trim()) {
    qs.push({
      id: "q-meds",
      text: "Could anything I currently take be contributing, and is there anything that should not be combined with possible treatments?",
    });
  }
  if (packet.costEstimate) {
    qs.push({
      id: "q-cost",
      text: `${packet.costEstimate.example ? "The hypothetical example comes to" : "I estimated about"} $${packet.costEstimate.monthlyTotal.toLocaleString("en-US")}/month for ${packet.costEstimate.mode} (${packet.costEstimate.channel}). Are there lower-cost legitimate options you would consider equivalent?`,
    });
  }
  if (compareLogScores(log)) {
    qs.push({ id: "q-scores", text: "How should we interpret my two SHIM scores alongside what I noticed day to day?" });
  } else if (log && log.checkInCount > 0) {
    qs.push({
      id: "q-log",
      text: `I have ${log.checkInCount} weekly check-in${log.checkInCount === 1 ? "" : "s"} logged${
        log.interventionName ? ` on ${log.interventionName}` : ""
      }. Does that trend change anything about the plan?`,
    });
  }
  qs.push({
    id: "q-next-step",
    text: "What would you suggest as a reasonable next step, and what should I watch for before we next talk?",
  });

  return qs;
}

export type LogSummary = {
  baselineDate?: string;
  baselineShim?: number | null;
  interventionName?: string;
  started?: string;
  observations?: Array<{ date?: string; firmness?: number; confidence?: number; sideEffects?: string }>;
  latestDate?: string;
  checkInCount: number;
  latestFirmness?: number;
  latestConfidence?: number;
  latestNotes?: string;
  latestSideEffects?: string;
  outcome?: string;
  outcomeShim?: number | null;
  outcomeDate?: string;
};

// Only pair two full scores from the same Log, never weekly ratings or the standalone screen.
export function compareLogScores(log: LogSummary | null) {
  if (!log) return null;
  const { baselineShim: start, outcomeShim: end, baselineDate: from, outcomeDate: to } = log;
  const validDate = (day?: string): day is string =>
    typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day) &&
    Number.isFinite(Date.parse(day)) && new Date(day).toISOString().startsWith(day);
  const score = (n?: number | null): n is number =>
    typeof n === "number" && Number.isInteger(n) && n >= 5 && n <= 25;
  if (!validDate(from) || !validDate(to) || from >= to || !score(start) || !score(end)) return null;
  const delta = end - start;
  const change = delta === 0 ? "no change" : `${delta > 0 ? "+" : ""}${delta} point${Math.abs(delta) === 1 ? "" : "s"}`;
  return {
    points: [{ date: from, score: start }, { date: to, score: end }],
    description: `Self-scored SHIM ${start}/25 (${from}) → ${end}/25 (${to}), ${change}. Scores alone cannot establish a cause.`,
  };
}

const logScore = z.nullish(shimScore);
const summaryInput = z.object({
  baseline: z.nullish(z.object({ date: optionalText, shim: logScore })),
  intervention: z.nullish(z.object({ name: optionalText, started: optionalText })),
  checkins: z.optional(z.array(z.object({
    date: optionalText, notes: optionalText, sideEffects: optionalText,
    firmness: value, confidence: value,
  }))),
  outcome: z.nullish(z.object({ result: optionalText, date: optionalText, shim: logScore })),
});

/** Read only the fields needed for the packet, without trusting browser storage. */
export function summarizeLog(raw: unknown): LogSummary | null {
  const result = summaryInput.safeParse(raw);
  if (!result.success) return null;
  const parsed = result.data;
  const checkins = parsed.checkins ?? [];
  const sorted = [...checkins].sort((a, b) => String(a.date ?? "").localeCompare(String(b.date ?? "")));
  const latest = sorted[sorted.length - 1];
  if (!parsed.baseline?.date && !parsed.intervention && !parsed.outcome && checkins.length === 0) return null;
  return {
    baselineDate: parsed.baseline?.date,
    baselineShim: parsed.baseline?.shim ?? null,
    started: parsed.intervention?.started,
    observations: sorted.map(({ date, firmness, confidence, sideEffects }) => ({ date, firmness, confidence, sideEffects })),
    interventionName: parsed.intervention?.name || undefined,
    latestDate: latest?.date,
    checkInCount: checkins.length,
    latestFirmness: latest?.firmness,
    latestConfidence: latest?.confidence,
    latestNotes: latest?.notes || undefined,
    latestSideEffects: latest?.sideEffects || undefined,
    outcomeDate: parsed.outcome?.date,
    outcomeShim: parsed.outcome?.shim,
    outcome: parsed.outcome?.result,
  };
}

export function readLogSummary(): LogSummary | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem("sos.log.v1");
    return raw ? summarizeLog(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

// These inputs also accept notes and results that already specify a unit.
export function formatLabEntry(raw: string, unit: string) {
  const value = raw.trim();
  return /^[<>≤≥]?\s*\d+(?:[.,]\d+)?$/.test(value) ? value + unit : value;
}

export function hasLabResults(labs?: LabSnapshot): labs is LabSnapshot {
  return !!labs && (
    [labs.totalT, labs.shbg, labs.albumin, labs.freeT, labs.bioavailableT].some(n => n != null) ||
    [labs.lh, labs.fsh, labs.hba1c, labs.hsCrp, labs.fastingInsulin].some(value => value?.trim())
  );
}

export function packetToPlainText(
  packet: ClinicianPrepPacket,
  logSummary: LogSummary | null,
  { includeLatestNote = false } = {}
): string {
  const lines: string[] = [
    "SKIN OVER STEEL — PATIENT VISIT SUMMARY",
    `Generated: ${new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })}`,
    "Disclaimer: Patient-recorded educational summary for clinical discussion.",
    "",
  ];

  if (packet.symptomBaseline) {
    lines.push("SYMPTOM BASELINE (IIEF-5 / SHIM)");
    lines.push(
      `   Score: ${packet.symptomBaseline.score}/25 (${packet.symptomBaseline.severity})`
    );
    lines.push(`   Date: ${packet.symptomBaseline.date}`);
    lines.push("");
  }

  if (hasLabResults(packet.labSnapshot)) {
    lines.push("LAB SNAPSHOT");
    const l = packet.labSnapshot;
    lines.push(`   Saved ${l.date} · Patient-reported inputs, calculated values are estimates.`);
    if (l.totalT !== undefined)
      lines.push(`   Total T: ${l.totalT} ${l.totalTUnit ?? "ng/dL"}`);
    if (l.shbg !== undefined) lines.push(`   SHBG: ${l.shbg} nmol/L`);
    if (l.albumin !== undefined) lines.push(`   Albumin: ${l.albumin} g/dL${l.albuminAssumed ? " (assumed)" : ""}`);
    if (l.freeT !== undefined)
      lines.push(
        `   Calculated Free T: ${l.freeT.toFixed(2)} ng/dL (${l.freeTPct?.toFixed(2) ?? "—"}%)`
      );
    if (l.bioavailableT !== undefined)
      lines.push(
        `   Bioavailable T: ${l.bioavailableT.toFixed(1)} ng/dL (${l.bioavailableTPct?.toFixed(1) ?? "—"}%)`
      );
    if (l.lh?.trim()) lines.push(`   LH: ${formatLabEntry(l.lh, " mIU/mL")}`);
    if (l.fsh?.trim()) lines.push(`   FSH: ${formatLabEntry(l.fsh, " mIU/mL")}`);
    if (l.hba1c?.trim()) lines.push(`   HbA1c: ${formatLabEntry(l.hba1c, "%")}`);
    if (l.hsCrp?.trim()) lines.push(`   hs-CRP: ${formatLabEntry(l.hsCrp, " mg/L")}`);
    if (l.fastingInsulin?.trim()) lines.push(`   Fasting Insulin: ${formatLabEntry(l.fastingInsulin, " µIU/mL")}`);
    lines.push("");
  }

  const ap = packet.appointment;
  if (ap && (ap.situation.trim() || ap.started.trim() || ap.onset || ap.morning || ap.labsBringing.length)) {
    lines.push("WHAT IS HAPPENING (APPOINTMENT WORKSHEET)");
    if (ap.situation.trim()) lines.push(`   In my words: ${ap.situation}`);
    if (ap.started.trim() || ap.onset)
      lines.push(`   Onset: ${[ap.started.trim(), ap.onset && `${ap.onset} onset`].filter(Boolean).join(" · ")}`);
    if (ap.morning) lines.push(`   Morning erections: ${ap.morning}`);
    if (ap.labsBringing.length) lines.push(`   Lab reports brought: ${ap.labsBringing.join(", ")}`);
    lines.push("");
  }

  const m = packet.medicationsHistory;
  if (m && [m.whatChanged, m.currentMeds, m.duration].some(value => value.trim())) {
    lines.push("CURRENT MEDICATIONS & HISTORY");
    if (m.whatChanged.trim()) lines.push(`   What changed: ${m.whatChanged}`);
    if (m.currentMeds.trim()) lines.push(`   Current meds/supplements: ${m.currentMeds}`);
    if (m.duration.trim()) lines.push(`   Duration: ${m.duration}`);
    lines.push("");
  }

  if (packet.costEstimate) {
    const c = packet.costEstimate;
    lines.push(c.example ? "COST ESTIMATE (HYPOTHETICAL EXAMPLE)" : "COST ESTIMATE");
    lines.push(`   ${c.mode} · ${c.channel}: ~$${c.monthlyTotal}/mo, ~$${c.annualTotal}/yr (${c.date})`);
    lines.push("");
  }

  if (logSummary) {
    lines.push("THE LOG (N=1 TRACKER) SUMMARY");
    if (logSummary.interventionName) lines.push(`   Intervention: ${logSummary.interventionName}`);
    const comparison = compareLogScores(logSummary);
    if (comparison) lines.push(`   ${comparison.description}`);
    else if (logSummary.baselineDate)
      lines.push(
        `   Baseline: ${logSummary.baselineDate}${
          logSummary.baselineShim != null ? ` · IIEF-5 ${logSummary.baselineShim}/25` : ""
        }`
      );
    if (logSummary.latestSideEffects) lines.push(`   Latest side effects noted: ${logSummary.latestSideEffects}`);
    if (logSummary.outcome) lines.push(`   Outcome: ${logSummary.outcome}`);
    lines.push(
      `   Check-ins recorded: ${logSummary.checkInCount}${
        logSummary.latestDate ? ` (latest: ${logSummary.latestDate})` : ""
      }`
    );
    if (includeLatestNote && logSummary.latestNotes) lines.push(`   Latest note: ${logSummary.latestNotes}`);
    lines.push("");
  }

  const questions = packet.questions.filter(q => q.text.trim());
  if (questions.length) {
    lines.push("QUESTIONS FOR CLINICIAN");
    questions.forEach((q, idx) => {
      lines.push(`   ${idx + 1}. ${q.text}`);
    });
  }

  return lines.join("\n");
}
