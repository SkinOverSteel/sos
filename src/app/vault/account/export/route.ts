import { exportAccount } from "@/lib/vault/account";
import { requireViewer } from "@/lib/vault/viewer";

/**
 * GET /vault/account/export: the signed-in member's data as a JSON download.
 * Behind the Vault flag and the session check like every /vault route
 * (proxy.ts, then requireViewer here). Never cached.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const v = await requireViewer();
  const data = await exportAccount(v.id);
  if (!data) return Response.json({ error: "Not found." }, { status: 404 });
  const day = new Date().toISOString().slice(0, 10);
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="sos-vault-${v.handle}-${day}.json"`,
      "Cache-Control": "no-store, private",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
