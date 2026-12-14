import { getDb } from "@/db/client";
import { DbLogRepo } from "@/lib/log-repo/db";
import { renderClinicianPdf } from "@/lib/vault/clinician-pdf";
import { requireViewer } from "@/lib/vault/viewer";

/**
 * GET /vault/protocols/[id]/pdf: the clinician export as a one-page PDF.
 * Reading your own record needs only a session (lapsed members keep it);
 * DbLogRepo scopes the read to the signed-in member, so another member's id
 * is a 404. Never cached; the filename carries no health words.
 */
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const v = await requireViewer();
  const record = await new DbLogRepo(getDb(), v.id).get(id);
  if (!record) return new Response("Not found.", { status: 404 });
  const stamp = new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  const pdf = await renderClinicianPdf(record, v.handle, stamp);
  const day = new Date().toISOString().slice(0, 10);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="sos-summary-${day}.pdf"`,
      "Cache-Control": "no-store, private",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
