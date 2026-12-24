import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ClinicianLetterhead } from "@/components/ClinicianLetterhead";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { MorseSOS } from "@/components/MorseSOS";
import { PrintButton } from "@/components/vault/PrintButton";
import { VaultTrend } from "@/components/vault/VaultTrend";
import type { LabEntry } from "@/db/schema";
import { INTERVENTIONS, OUTCOME_LABELS, formatDate, type OutcomeResult } from "@/lib/log";
import { loadProtocol } from "@/lib/vault/load";
import { isCategory } from "@/lib/vault/protocol-model";
import { requireViewer } from "@/lib/vault/viewer";

/**
 * Clinician export: one print-ready page on the appointment-sheet letterhead
 * (ClinicianLetterhead + the .sos-clinician-print rules in globals.css, which
 * strip app chrome on paper). "Print / save as PDF" uses the browser's PDF
 * engine, so the export matches the free Log's and the appointment sheet's.
 *
 * Content is the member's record as entered: baseline labs, the intervention
 * in their own words, the weekly trend, the outcome. No dosing field exists
 * to print. Grades: ANECDOTE for the log itself, plus the category grade.
 */
export const metadata: Metadata = { title: "Clinician export" };

type Params = Promise<{ id: string }>;
type Search = Promise<Record<string, string | string[] | undefined>>;

const mono = { width: "100%", borderCollapse: "collapse", fontFamily: "var(--sos-mono)", fontSize: "13px" } as const;

function Row({ k, v }: { k: string; v: ReactNode }) {
  return (
    <tr style={{ borderBottom: "1px solid var(--sos-line)" }}>
      <td style={{ padding: "6px 0", color: "var(--sos-text-lo)", verticalAlign: "top", width: "38%" }}>{k}</td>
      <td style={{ padding: "6px 0 6px 16px", fontWeight: 700, color: "var(--sos-text-hi)", whiteSpace: "pre-wrap" }}>{v}</td>
    </tr>
  );
}

function Heading({ children }: { children: ReactNode }) {
  return (
    <p className="sos-letterhead__legend-title" style={{ margin: "16px 0 8px" }}>
      {children}
    </p>
  );
}

function Labs({ labs }: { labs: LabEntry[] }) {
  if (!labs.length) return null;
  return (
    <table style={{ ...mono, fontSize: "12px", marginTop: "8px" }}>
      <thead>
        <tr style={{ color: "var(--sos-text-lo)", textAlign: "left" }}>
          <th style={{ padding: "4px 0", fontWeight: 500 }}>Test</th>
          <th style={{ padding: "4px 0", fontWeight: 500 }}>Result</th>
          <th style={{ padding: "4px 0", fontWeight: 500 }}>Drawn</th>
        </tr>
      </thead>
      <tbody>
        {labs.map((l, i) => (
          <tr key={i} style={{ borderTop: "1px solid var(--sos-line)" }}>
            <td style={{ padding: "5px 8px 5px 0" }}>{l.name}</td>
            <td style={{ padding: "5px 8px 5px 0" }}>{[l.value, l.unit].filter(Boolean).join(" ")}</td>
            <td style={{ padding: "5px 0" }}>{l.date ? formatDate(l.date) : "—"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default async function ExportPage({ params, searchParams }: { params: Params; searchParams: Search }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const v = await requireViewer();
  const data = await loadProtocol(v.id, id);
  if (!data) notFound();
  const { protocol: p, baseline, checkIns, outcome } = data;
  const info = isCategory(p.interventionCategory) ? INTERVENTIONS[p.interventionCategory] : null;
  const stamp = new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

  return (
    <div>
      <div className="sos-vault__export-bar">
        <Link href={`/vault/protocols/${p.id}`} className="sos-vault__meta">← Back to protocol</Link>
        <div className="sos-vault__row">
          <a href={`/vault/protocols/${p.id}/pdf`} className="sos-btn sos-btn--ghost" download>Download PDF</a>
          <PrintButton autoPrint={sp.print === "1"} />
        </div>
      </div>

      <div className="sos-clinician-print">
        <ClinicianLetterhead title={`Protocol summary: ${p.title}`} date={stamp} handle={v.handle} grades={["anecdote", ...(info ? [info.grade] : [])]}>
          <p style={{ marginTop: 0 }}>
            A patient-kept record of one trial: baseline, the intervention as the
            patient describes it, weekly self-ratings on two IIEF-5 items, and
            outcome. Prepared to inform a conversation, not to replace one.
          </p>
          {p.goal && <p><strong>Patient&apos;s goal:</strong> {p.goal}</p>}

          <MorseSOS style={{ margin: "14px 0" }} />

          <Heading>Baseline{baseline ? ` · ${formatDate(baseline.date)}` : ""}</Heading>
          {baseline ? (
            <>
              <table style={mono}>
                <tbody>
                  <Row k="IIEF-5 / SHIM" v={baseline.iief5 != null ? `${baseline.iief5} / 25` : "not taken"} />
                  {baseline.notes && <Row k="Notes" v={baseline.notes} />}
                </tbody>
              </table>
              <Labs labs={baseline.labs} />
            </>
          ) : (
            <p style={{ margin: 0 }}>Not recorded.</p>
          )}

          <Heading>Intervention{p.startedAt ? ` · started ${formatDate(p.startedAt)}` : ""}</Heading>
          <table style={mono}>
            <tbody>
              <Row k="Category" v={info?.label ?? "Not specified"} />
              <Row k="As described by the patient" v={p.interventionText || "—"} />
            </tbody>
          </table>
          {info && (
            <p style={{ display: "flex", alignItems: "center", gap: "10px", margin: "12px 0 0", flexWrap: "wrap" }}>
              <span style={{ flexShrink: 0 }}><EvidenceBadge grade={info.grade} /></span>
              <span>Evidence for this category as a whole. {info.note}</span>
            </p>
          )}

          <Heading>Weekly check-ins ({checkIns.length})</Heading>
          <VaultTrend checkIns={checkIns} />
          {checkIns.length ? (
            <table style={{ ...mono, fontSize: "12px" }}>
              <thead>
                <tr style={{ color: "var(--sos-text-lo)", textAlign: "left" }}>
                  <th style={{ padding: "4px 0", fontWeight: 500 }}>Wk</th>
                  <th style={{ padding: "4px 0", fontWeight: 500 }}>Date</th>
                  <th style={{ padding: "4px 0", fontWeight: 500 }}>Firmness</th>
                  <th style={{ padding: "4px 0", fontWeight: 500 }}>Confidence</th>
                  <th style={{ padding: "4px 0", fontWeight: 500 }}>Side effects / notes</th>
                </tr>
              </thead>
              <tbody>
                {checkIns.map((c) => (
                  <tr key={c.id} style={{ borderTop: "1px solid var(--sos-line)" }}>
                    <td style={{ padding: "5px 8px 5px 0" }}>{c.week}</td>
                    <td style={{ padding: "5px 8px 5px 0" }}>{formatDate(c.date)}</td>
                    <td style={{ padding: "5px 8px 5px 0" }}>{c.metrics.firmness} / 5</td>
                    <td style={{ padding: "5px 8px 5px 0" }}>{c.metrics.confidence} / 5</td>
                    <td style={{ padding: "5px 0", whiteSpace: "pre-wrap" }}>
                      {[c.metrics.sideEffects, c.notes].filter(Boolean).join(" · ") || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p style={{ margin: 0 }}>None recorded.</p>
          )}

          <Heading>Outcome{outcome ? ` · ${formatDate(outcome.date)}` : ""}</Heading>
          {outcome ? (
            <>
              <table style={mono}>
                <tbody>
                  <Row k="Result" v={OUTCOME_LABELS[outcome.result as OutcomeResult] ?? outcome.result} />
                  <Row k="IIEF-5 / SHIM, before → after" v={`${baseline?.iief5 ?? "—"} → ${outcome.iief5 ?? "—"}`} />
                  {outcome.summary && <Row k="Summary" v={outcome.summary} />}
                </tbody>
              </table>
              <Labs labs={outcome.labs} />
            </>
          ) : (
            <p style={{ margin: 0 }}>Trial still in progress.</p>
          )}

          <p style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "16px" }}>
            <span style={{ flexShrink: 0 }}><EvidenceBadge grade="anecdote" /></span>
            <span>
              This log is one person&apos;s experience (n=1). It is a signal to
              discuss, not evidence that the intervention works.
            </span>
          </p>
        </ClinicianLetterhead>
      </div>
    </div>
  );
}
