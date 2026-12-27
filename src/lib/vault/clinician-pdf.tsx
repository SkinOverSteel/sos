import { ESTABLISHED_DEFINITION } from "@/lib/grade-definitions";
import { Document, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { evidence, type Grade } from "@/assets/brand/signals";
import { INTERVENTIONS, OUTCOME_LABELS, formatDate } from "@/lib/log";
import type { ProtocolRecord } from "@/lib/log-repo/types";
import { isCategory } from "./protocol-model";
import { tok, type PdfToken } from "./pdf-tokens";

/**
 * The Vault's clinician export as a real PDF: the same content, order and
 * grades as /vault/protocols/[id]/export (the HTML letterhead), rendered on
 * the server so every device gets the same one-page file.
 *
 * Two layers:
 * - clinicianModel(): pure. Decides every line of text. Unit-tested.
 * - ClinicianPdf / renderClinicianPdf(): layout only, from the model.
 *
 * Guardrails carried over: the intervention is printed as the patient wrote
 * it, there is no dose field to print, the log itself is graded ANECDOTE,
 * and the framing is a conversation aid, not advice.
 */

export type Row = { k: string; v: string };
export type Lab = { name: string; result: string; drawn: string };
export type GradeLine = { grade: Grade; label: string; text: string };

export type ClinicianModel = {
  /** True if any character had to be replaced because the PDF font can't draw it. */
  lossy: boolean;
  title: string;
  meta: string;
  intro: string;
  goal: string | null;
  baseline: { heading: string; rows: Row[]; labs: Lab[] } | null;
  intervention: { heading: string; rows: Row[]; grade: GradeLine | null };
  checkIns: { heading: string; rows: string[][] };
  outcome: { heading: string; rows: Row[]; labs: Lab[] } | null;
  anecdote: GradeLine;
  legend: GradeLine[];
};

/**
 * The PDF uses the standard PDF fonts (Helvetica, Times, Courier), which can
 * only draw Windows-1252. Anything else would print as garbage, which is not
 * acceptable in a medical record, so it becomes "?" and the page says so.
 */
const CP1252_EXTRA = "€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ";
export function pdfSafe(text: string): { text: string; lossy: boolean } {
  let lossy = false;
  const out = Array.from(text, (ch) => {
    const c = ch.codePointAt(0)!;
    if (c === 10 || (c >= 0x20 && c <= 0x7e) || (c >= 0xa0 && c <= 0xff) || CP1252_EXTRA.includes(ch)) return ch;
    lossy = true;
    return "?";
  }).join("");
  return { text: out, lossy };
}

const labsOf = (labs: { name: string; value: string; unit: string; date: string }[]): Lab[] =>
  labs.map((l) => ({ name: l.name, result: [l.value, l.unit].filter(Boolean).join(" "), drawn: l.date ? formatDate(l.date) : "—" }));

const line = (grade: Grade, text: string): GradeLine => ({ grade, label: evidence[grade].label.toUpperCase(), text });

export function clinicianModel(p: ProtocolRecord, handle: string, stamp: string): ClinicianModel {
  let lossy = false;
  const clean = <T,>(v: T): T => {
    if (typeof v === "string") {
      const r = pdfSafe(v);
      lossy ||= r.lossy;
      return r.text as T;
    }
    if (Array.isArray(v)) return v.map(clean) as T;
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x)])) as T;
    return v;
  };
  const m = clean(rawModel(p, handle, stamp));
  return { ...m, lossy };
}

function rawModel(p: ProtocolRecord, handle: string, stamp: string): Omit<ClinicianModel, "lossy"> {
  const info = isCategory(p.interventionCategory) ? INTERVENTIONS[p.interventionCategory] : null;
  const b = p.baseline;
  const o = p.outcome;
  return {
    title: `Protocol summary: ${p.title}`,
    meta: ["Prepared by the patient via skinoversteel.com", handle, stamp].join(" · "),
    intro:
      "A patient-kept record of one trial: baseline, the intervention as the patient describes it, weekly self-ratings on two IIEF-5 items, and outcome. Prepared to inform a conversation, not to replace one.",
    goal: p.goal || null,
    baseline: b
      ? {
          heading: `Baseline · ${formatDate(b.date)}`,
          rows: [
            { k: "IIEF-5 / SHIM", v: b.iief5 != null ? `${b.iief5} / 25` : "not taken" },
            ...(b.notes ? [{ k: "Notes", v: b.notes }] : []),
          ],
          labs: labsOf(b.labs),
        }
      : null,
    intervention: {
      heading: `Intervention${p.startedAt ? ` · started ${formatDate(p.startedAt)}` : ""}`,
      rows: [
        { k: "Category", v: info?.label ?? "Not specified" },
        { k: "As described by the patient", v: p.interventionText || "—" },
      ],
      grade: info ? line(info.grade, `Evidence for this category as a whole. ${info.note}`) : null,
    },
    checkIns: {
      heading: `Weekly check-ins (${p.checkIns.length})`,
      rows: p.checkIns.map((c) => [
        String(c.week),
        formatDate(c.date),
        `${c.metrics.firmness} / 5`,
        `${c.metrics.confidence} / 5`,
        [c.metrics.sideEffects, c.notes].filter(Boolean).join(" · ") || "—",
      ]),
    },
    outcome: o
      ? {
          heading: `Outcome · ${formatDate(o.date)}`,
          rows: [
            { k: "Result", v: OUTCOME_LABELS[o.result] ?? o.result },
            { k: "IIEF-5 / SHIM, before / after", v: `${b?.iief5 ?? "—"} before, ${o.iief5 ?? "—"} after` },
            ...(o.summary ? [{ k: "Summary", v: o.summary }] : []),
          ],
          labs: labsOf(o.labs),
        }
      : null,
    anecdote: line(
      "anecdote",
      "This log is one person's experience (n=1). It is a signal to discuss, not evidence that the intervention works.",
    ),
    legend: [
      line("established", ESTABLISHED_DEFINITION),
      line("emerging", "Early or mixed research"),
      line("anecdote", "Personal experience, not clinical evidence"),
      line("high-risk", "Evidence points to injury"),
    ],
  };
}

/* ---- layout ---- */

const gradeColor = (g: Grade) => tok(evidence[g].token as PdfToken);

const s = StyleSheet.create({
  page: { padding: 40, fontFamily: "Times-Roman", fontSize: 10, color: tok("--sos-text-md"), backgroundColor: tok("--sos-e2") },
  head: { flexDirection: "row", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: tok("--sos-line"), paddingBottom: 8, marginBottom: 12 },
  mark: { fontFamily: "Helvetica-Bold", fontSize: 12, letterSpacing: 1, color: tok("--sos-text-hi") },
  kicker: { fontFamily: "Courier", fontSize: 8, letterSpacing: 1, color: tok("--sos-text-lo"), textTransform: "uppercase" },
  title: { fontFamily: "Helvetica-Bold", fontSize: 15, color: tok("--sos-text-hi"), marginBottom: 3 },
  meta: { fontFamily: "Courier", fontSize: 8, color: tok("--sos-text-lo"), marginBottom: 10 },
  para: { marginBottom: 6, lineHeight: 1.35 },
  h: { fontFamily: "Courier-Bold", fontSize: 8.5, letterSpacing: 1, textTransform: "uppercase", color: tok("--sos-text-hi"), marginTop: 12, marginBottom: 5 },
  row: { flexDirection: "row", borderBottomWidth: 0.5, borderBottomColor: tok("--sos-line"), paddingVertical: 3 },
  k: { width: "38%", fontFamily: "Courier", fontSize: 8.5, color: tok("--sos-text-lo") },
  v: { width: "62%", fontFamily: "Courier-Bold", fontSize: 8.5, color: tok("--sos-text-hi") },
  cell: { fontFamily: "Courier", fontSize: 8, paddingRight: 4 },
  th: { fontFamily: "Courier", fontSize: 7.5, color: tok("--sos-text-lo") },
  gradeRow: { flexDirection: "row", alignItems: "center", marginTop: 6 },
  badge: { fontFamily: "Courier-Bold", fontSize: 7, letterSpacing: 0.8, borderWidth: 0.75, borderRadius: 2, paddingHorizontal: 4, paddingVertical: 1.5, marginRight: 6 },
  legend: { marginTop: 14, paddingTop: 8, borderTopWidth: 1, borderTopColor: tok("--sos-line") },
  foot: { position: "absolute", bottom: 24, left: 40, right: 40, fontFamily: "Courier", fontSize: 7, color: tok("--sos-text-lo"), textAlign: "center" },
});

function Badge({ g }: { g: GradeLine }) {
  // Outline only, never filled (brand rule for grade badges).
  return <Text style={[s.badge, { color: gradeColor(g.grade), borderColor: gradeColor(g.grade) }]}>{g.label}</Text>;
}

function Grade({ g }: { g: GradeLine }) {
  return (
    <View style={s.gradeRow} wrap={false}>
      <Badge g={g} />
      <Text style={{ flex: 1, fontSize: 9 }}>{g.text}</Text>
    </View>
  );
}

function Rows({ rows }: { rows: Row[] }) {
  return (
    <View>
      {rows.map((r, i) => (
        <View key={i} style={s.row} wrap={false}>
          <Text style={s.k}>{r.k}</Text>
          <Text style={s.v}>{r.v}</Text>
        </View>
      ))}
    </View>
  );
}

function Table({ head, rows, widths }: { head: string[]; rows: string[][]; widths: string[] }) {
  if (!rows.length) return null;
  return (
    <View style={{ marginTop: 4 }}>
      <View style={[s.row, { borderBottomColor: tok("--sos-text-lo") }]}>
        {head.map((h, i) => (
          <Text key={i} style={[s.th, { width: widths[i] }]}>{h}</Text>
        ))}
      </View>
      {rows.map((r, i) => (
        <View key={i} style={s.row} wrap={false}>
          {r.map((c, j) => (
            <Text key={j} style={[s.cell, { width: widths[j] }]}>{c}</Text>
          ))}
        </View>
      ))}
    </View>
  );
}

const labTable = (labs: Lab[]) => (
  <Table head={["Test", "Result", "Drawn"]} widths={["40%", "35%", "25%"]} rows={labs.map((l) => [l.name, l.result, l.drawn])} />
);

export function ClinicianPdf({ m }: { m: ClinicianModel }) {
  return (
    <Document title={m.title} author="Skin Over Steel" creator="skinoversteel.com" producer="skinoversteel.com">
      <Page size="LETTER" style={s.page}>
        <View style={s.head}>
          <Text style={s.mark}>SKIN OVER STEEL</Text>
          <Text style={s.kicker}>Clinician summary</Text>
        </View>
        <Text style={s.title}>{m.title}</Text>
        <Text style={s.meta}>{m.meta}</Text>
        <Text style={s.para}>{m.intro}</Text>
        {m.goal && <Text style={s.para}>Patient&apos;s goal: {m.goal}</Text>}

        <Text style={s.h}>{m.baseline?.heading ?? "Baseline"}</Text>
        {m.baseline ? (
          <>
            <Rows rows={m.baseline.rows} />
            {labTable(m.baseline.labs)}
          </>
        ) : (
          <Text>Not recorded.</Text>
        )}

        <Text style={s.h}>{m.intervention.heading}</Text>
        <Rows rows={m.intervention.rows} />
        {m.intervention.grade && <Grade g={m.intervention.grade} />}

        <Text style={s.h}>{m.checkIns.heading}</Text>
        {m.checkIns.rows.length ? (
          <Table
            head={["Wk", "Date", "Firmness", "Confidence", "Side effects / notes"]}
            widths={["7%", "18%", "13%", "14%", "48%"]}
            rows={m.checkIns.rows}
          />
        ) : (
          <Text>None recorded.</Text>
        )}

        <Text style={s.h}>{m.outcome?.heading ?? "Outcome"}</Text>
        {m.outcome ? (
          <>
            <Rows rows={m.outcome.rows} />
            {labTable(m.outcome.labs)}
          </>
        ) : (
          <Text>Trial still in progress.</Text>
        )}

        <Grade g={m.anecdote} />
        {m.lossy && (
          <Text style={[s.meta, { marginTop: 8 }]}>
            Some characters in this record can&apos;t be drawn in a PDF and appear as &quot;?&quot;. The on-screen clinician export shows them exactly.
          </Text>
        )}

        <View style={s.legend} wrap={false}>
          <Text style={s.kicker}>Evidence grades</Text>
          {m.legend.map((g) => (
            <Grade key={g.grade} g={g} />
          ))}
        </View>

        <Text style={s.foot} fixed render={({ pageNumber, totalPages }) => `For discussion with your clinician · page ${pageNumber} of ${totalPages}`} />
      </Page>
    </Document>
  );
}

export async function renderClinicianPdf(p: ProtocolRecord, handle: string, stamp: string): Promise<Buffer> {
  return renderToBuffer(<ClinicianPdf m={clinicianModel(p, handle, stamp)} />);
}
