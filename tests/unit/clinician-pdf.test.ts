import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { ProtocolRecord } from "@/lib/log-repo/types";
import { clinicianModel, renderClinicianPdf } from "@/lib/vault/clinician-pdf";
import { PDF_TOKENS } from "@/lib/vault/pdf-tokens";

const record: ProtocolRecord = {
  id: "00000000-0000-4000-8000-000000000001",
  title: "Spring trial",
  goal: "Steadier erections",
  status: "closed",
  startedAt: "2026-03-02",
  updatedAt: "2026-04-01T00:00:00.000Z",
  interventionCategory: "injection",
  interventionText: "Trimix, per my clinic's handout\nDr. A",
  baseline: { date: "2026-03-01", labs: [{ name: "Total T", value: "312", unit: "ng/dL", date: "2026-02-20" }], iief5: 12, notes: "baseline notes" },
  checkIns: [
    { id: "a", date: "2026-03-09", week: 2, metrics: { firmness: 3, confidence: 3, sideEffects: "mild ache" }, notes: "" },
    { id: "b", date: "2026-03-16", week: 3, metrics: { firmness: 4, confidence: 4, sideEffects: "" }, notes: "better" },
  ],
  outcome: { date: "2026-04-01", result: "improved", iief5: 19, summary: "Worth continuing", labs: [] },
};

describe("clinician PDF tokens", () => {
  it("match the light palette in brand/tokens.css exactly", () => {
    const css = readFileSync(fileURLToPath(new URL("../../brand/tokens.css", import.meta.url)), "utf8");
    const start = css.indexOf('[data-theme="light"]');
    expect(start).toBeGreaterThan(-1);
    const block = css.slice(start, css.indexOf("}", start));
    for (const [name, value] of Object.entries(PDF_TOKENS)) {
      const m = block.match(new RegExp(`${name}:\\s*(#[0-9A-Fa-f]{6})`));
      expect(m?.[1]?.toUpperCase(), name).toBe(value.toUpperCase());
    }
  });
});

describe("clinicianModel", () => {
  const m = clinicianModel(record, "quiet-harbor", "Apr 1, 2026");

  it("prints the intervention exactly as the patient wrote it, with no dose fields", () => {
    expect(m.intervention.rows).toEqual([
      { k: "Category", v: "Intracavernosal injection (trimix, alprostadil)" },
      { k: "As described by the patient", v: "Trimix, per my clinic's handout\nDr. A" },
    ]);
    const keys = [m.baseline, m.intervention, m.outcome].flatMap((sec) => sec?.rows.map((r) => r.k) ?? []);
    expect(keys.filter((k) => /dose|dosing|unit|frequency|route|mg/i.test(k))).toEqual([]);
  });

  it("grades the log ANECDOTE and the category by its own grade, and carries the legend", () => {
    expect(m.anecdote.grade).toBe("anecdote");
    expect(m.anecdote.text).toMatch(/n=1/);
    expect(m.intervention.grade?.grade).toBe("established");
    expect(m.legend.map((g) => g.label)).toEqual(["ESTABLISHED", "EMERGING", "ANECDOTE", "HIGH RISK"]);
  });

  it("frames itself as a conversation aid and shows the handle, never an email", () => {
    expect(m.intro).toMatch(/not to replace one/);
    expect(m.meta).toBe("Prepared by the patient via skinoversteel.com · quiet-harbor · Apr 1, 2026");
  });

  it("carries every check-in and the before/after score", () => {
    expect(m.checkIns.rows).toEqual([
      ["2", "Mar 9, 2026", "3 / 5", "3 / 5", "mild ache"],
      ["3", "Mar 16, 2026", "4 / 5", "4 / 5", "better"],
    ]);
    expect(m.outcome?.rows[1].v).toBe("12 before, 19 after");
  });

  it("replaces characters the PDF font can't draw, and says so", () => {
    expect(m.lossy).toBe(false);
    const odd = clinicianModel({ ...record, interventionText: "Añez — “ok” 日本 😀" }, "h", "d");
    expect(odd.lossy).toBe(true);
    expect(odd.intervention.rows[1].v).toBe("Añez — “ok” ?? ?");
  });

  it("handles an empty protocol without inventing data", () => {
    const empty = clinicianModel({ ...record, baseline: null, checkIns: [], outcome: null, interventionCategory: null, interventionText: "", goal: "" }, "h", "d");
    expect(empty.baseline).toBeNull();
    expect(empty.outcome).toBeNull();
    expect(empty.goal).toBeNull();
    expect(empty.intervention.grade).toBeNull();
    expect(empty.intervention.rows[1].v).toBe("—");
  });
});

describe("renderClinicianPdf", () => {
  it("renders a valid PDF", async () => {
    const pdf = await renderClinicianPdf(record, "quiet-harbor", "Apr 1, 2026");
    expect(pdf.subarray(0, 5).toString("latin1")).toBe("%PDF-");
    expect(pdf.length).toBeGreaterThan(2000);
    expect(pdf.subarray(-6).toString("latin1")).toMatch(/%%EOF/);
  });

  it("does not throw on long text or characters outside Latin-1", async () => {
    const long = { ...record, interventionText: "ñ é ü — “quotes” 日本語 😀 ".repeat(40), checkIns: Array.from({ length: 60 }, (_, i) => ({ ...record.checkIns[0], id: String(i) })) };
    const pdf = await renderClinicianPdf(long, "h", "d");
    expect(pdf.subarray(0, 5).toString("latin1")).toBe("%PDF-");
  });
});
