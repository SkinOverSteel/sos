import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { CheckInForm } from "@/components/vault/CheckInForm";
import { LabRows } from "@/components/vault/LabRows";
import { VaultTrend } from "@/components/vault/VaultTrend";
import { INTERVENTIONS, OUTCOME_LABELS } from "@/lib/log";
import { loadProtocol } from "@/lib/vault/load";
import { CATEGORIES, RESULTS, isCategory } from "@/lib/vault/protocol-model";
import { requireViewer } from "@/lib/vault/viewer";
import { ReadOnlyBanner } from "@/components/vault/ReadOnlyBanner";
import {
  addCheckIn,
  deleteCheckIn,
  deleteProtocol,
  reopenProtocol,
  saveBaseline,
  saveOutcome,
  updateProtocol,
} from "../../actions";

export const metadata: Metadata = { title: "Protocol" };

type Params = Promise<{ id: string }>;

function Section({ num, title, children }: { num: string; title: string; children: React.ReactNode }) {
  return (
    <section className="sos-frame sos-frame--pad sos-log-section" aria-labelledby={`vs-${num}`}>
      <div className="sos-log-section-head">
        <h2 id={`vs-${num}`}>
          <span aria-hidden="true">{num.padStart(2, "0")}</span>
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}

export default async function ProtocolPage({ params }: { params: Params }) {
  const { id } = await params;
  const v = await requireViewer();
  const data = await loadProtocol(v.id, id);
  const readOnly = !v.member;
  if (!data) notFound();
  const { protocol: p, baseline, checkIns, outcome } = data;
  const info = isCategory(p.interventionCategory) ? INTERVENTIONS[p.interventionCategory] : null;
  const today = new Date().toISOString().slice(0, 10);
  const safetyLink = p.interventionCategory === "injection" || p.interventionCategory === "unsupervised";

  return (
    <div className="sos-vault__stack">
      <div className="sos-vault__export-bar">
        <div>
          <p className="sos-kicker">Protocol · {p.status}</p>
          <h1 style={{ margin: 0 }}>{p.title}</h1>
        </div>
        <Link href={`/vault/protocols/${p.id}/export`} className="sos-btn sos-btn--ghost">
          Clinician export
        </Link>
      </div>

      {readOnly && <ReadOnlyBanner />}

      {/* A lapsed member reads; every write action re-checks membership server-side anyway. */}
      <fieldset disabled={readOnly} className="sos-vault__fieldset">

      <Section num="1" title="Protocol">
        <form action={updateProtocol.bind(null, p.id)}>
          <div className="sos-vault__fields">
            <div className="sos-vault__field">
              <label className="sos-label" htmlFor="p-title">Title</label>
              <input id="p-title" name="title" defaultValue={p.title} maxLength={120} required className="sos-field" />
            </div>
            <div className="sos-vault__field">
              <label className="sos-label" htmlFor="p-start">Started</label>
              <input id="p-start" name="startedAt" type="date" defaultValue={p.startedAt ?? ""} className="sos-field" />
            </div>
          </div>
          <div className="sos-vault__field">
            <label className="sos-label" htmlFor="p-goal">Goal, in your words</label>
            <textarea id="p-goal" name="goal" defaultValue={p.goal} rows={2} maxLength={500} className="sos-field" />
          </div>
          <div className="sos-vault__field">
            <label className="sos-label" htmlFor="p-cat">Category</label>
            <select id="p-cat" name="category" defaultValue={p.interventionCategory ?? ""} className="sos-field">
              <option value="">Not decided yet</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{INTERVENTIONS[c].label}</option>
              ))}
            </select>
          </div>
          <div className="sos-vault__field">
            <label className="sos-label" htmlFor="p-iv">Intervention, in your words</label>
            <textarea
              id="p-iv"
              name="interventionText"
              defaultValue={p.interventionText}
              rows={4}
              maxLength={2000}
              className="sos-field"
              aria-describedby="p-iv-hint"
            />
            <p id="p-iv-hint" className="sos-note sos-vault__hint">
              Free text, kept as you write it. Your prescriber&apos;s sheet is the record for the details of your prescription.
            </p>
          </div>
          {info && (
            <p className="sos-vault__row" style={{ marginBottom: "16px" }}>
              <EvidenceBadge grade={info.grade} />
              <span className="sos-note">
                {info.note} <Link href={info.learn}>Read the evidence</Link>
                {safetyLink && (
                  <>
                    {" · "}
                    <Link href="/support">Warning signs and when to seek care</Link>
                  </>
                )}
              </span>
            </p>
          )}
          <button type="submit" className="sos-btn sos-btn--primary">Save protocol</button>
        </form>
      </Section>

      <Section num="2" title="Baseline">
        <form action={saveBaseline.bind(null, p.id)}>
          <div className="sos-vault__fields">
            <div className="sos-vault__field">
              <label className="sos-label" htmlFor="b-date">Date</label>
              <input id="b-date" name="date" type="date" defaultValue={baseline?.date ?? today} className="sos-field" />
            </div>
            <div className="sos-vault__field">
              <label className="sos-label" htmlFor="b-iief">IIEF-5 / SHIM total</label>
              <input id="b-iief" name="iief5" type="number" min={5} max={25} step={1} defaultValue={baseline?.iief5 ?? ""} className="sos-field" aria-describedby="b-iief-hint" />
              <p id="b-iief-hint" className="sos-note sos-vault__hint">
                5–25, from <Link href="/tools/erectile-function-score">the self-check</Link>.
              </p>
            </div>
          </div>
          <div className="sos-vault__field">
            <LabRows prefix="lab" labs={baseline?.labs ?? []} />
          </div>
          <div className="sos-vault__field">
            <label className="sos-label" htmlFor="b-notes">Notes: history, what&apos;s been tried</label>
            <textarea id="b-notes" name="notes" defaultValue={baseline?.notes ?? ""} rows={3} maxLength={4000} className="sos-field" />
          </div>
          <button type="submit" className="sos-btn sos-btn--primary">Save baseline</button>
        </form>
      </Section>

      <Section num="3" title={`Weekly check-ins (${checkIns.length})`}>
        <VaultTrend checkIns={checkIns} />
        {checkIns.length > 0 && (
          <table className="sos-vault__labs" style={{ marginBottom: "20px" }}>
            <thead>
              <tr>
                <th scope="col">Wk</th>
                <th scope="col">Date</th>
                <th scope="col">Firmness</th>
                <th scope="col">Confidence</th>
                <th scope="col">Side effects / notes</th>
                <th scope="col"><span className="sr-only">Remove</span></th>
              </tr>
            </thead>
            <tbody>
              {checkIns.map((c) => (
                <tr key={c.id} style={{ borderTop: "1px solid var(--sos-line)" }}>
                  <td>{c.week}</td>
                  <td>{c.date}</td>
                  <td>{c.metrics.firmness} / 5</td>
                  <td>{c.metrics.confidence} / 5</td>
                  <td style={{ whiteSpace: "pre-wrap" }}>{[c.metrics.sideEffects, c.notes].filter(Boolean).join(" · ") || "—"}</td>
                  <td>
                    <form action={deleteCheckIn.bind(null, p.id, c.id)}>
                      <button type="submit" className="sos-vault__meta" style={{ background: "none", border: 0, cursor: "pointer" }} aria-label={`Remove check-in from ${c.date}`}>
                        Remove
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {p.status === "closed" ? (
          <p className="sos-note">This protocol is closed. Reopen it below to add check-ins.</p>
        ) : (
          <CheckInForm action={addCheckIn.bind(null, p.id)} today={today} />
        )}
      </Section>

      <Section num="4" title="Outcome">
        <form action={saveOutcome.bind(null, p.id)}>
          <div className="sos-vault__fields">
            <div className="sos-vault__field">
              <label className="sos-label" htmlFor="o-date">Date</label>
              <input id="o-date" name="date" type="date" defaultValue={outcome?.date ?? today} className="sos-field" />
            </div>
            <div className="sos-vault__field">
              <label className="sos-label" htmlFor="o-result">Result</label>
              <select id="o-result" name="result" defaultValue={outcome?.result ?? "unchanged"} className="sos-field">
                {RESULTS.map((r) => (
                  <option key={r} value={r}>{OUTCOME_LABELS[r]}</option>
                ))}
              </select>
            </div>
            <div className="sos-vault__field">
              <label className="sos-label" htmlFor="o-iief">IIEF-5 / SHIM at the end</label>
              <input id="o-iief" name="iief5" type="number" min={5} max={25} step={1} defaultValue={outcome?.iief5 ?? ""} className="sos-field" />
            </div>
          </div>
          <div className="sos-vault__field">
            <LabRows prefix="olab" labs={outcome?.labs ?? []} />
          </div>
          <div className="sos-vault__field">
            <label className="sos-label" htmlFor="o-sum">Summary</label>
            <textarea id="o-sum" name="summary" defaultValue={outcome?.summary ?? ""} rows={3} maxLength={4000} className="sos-field" aria-describedby="o-sum-hint" />
            <p id="o-sum-hint" className="sos-note sos-vault__hint">What happened, and what you&apos;d want your clinician to know.</p>
          </div>
          <div className="sos-vault__row">
            <button type="submit" className="sos-btn sos-btn--primary">{outcome ? "Update outcome" : "Close protocol with this outcome"}</button>
          </div>
        </form>
        {outcome && (
          <form action={reopenProtocol.bind(null, p.id)} style={{ marginTop: "12px" }}>
            <button type="submit" className="sos-btn sos-btn--ghost">Reopen protocol</button>
          </form>
        )}
      </Section>

      </fieldset>

      <details className="sos-card sos-vault__danger">
        <summary className="sos-vault__meta" style={{ cursor: "pointer" }}>Delete this protocol</summary>
        <p className="sos-note">Deletes the protocol and every baseline, check-in and outcome in it. No undo.</p>
        <form action={deleteProtocol.bind(null, p.id)}>
          <button type="submit" className="sos-btn sos-btn--danger">Delete protocol</button>
        </form>
      </details>
    </div>
  );
}
