import { auth, signOut, type VaultSession } from "@/auth";
import { deleteAccount } from "@/lib/vault/account";

/**
 * DELETE /api/account: hard-delete the signed-in member and everything they
 * own. Requires the header `X-Confirm-Delete: <handle>` so a stray request or
 * cross-site form can't trigger it (a cross-site form cannot set the header).
 */
export const dynamic = "force-dynamic";

export async function DELETE(request: Request) {
  const session = (await auth()) as VaultSession | null;
  if (!session?.user?.id) return Response.json({ error: "Not signed in." }, { status: 401 });

  const confirm = request.headers.get("x-confirm-delete") ?? "";
  if (!session.user.handle || confirm.toLowerCase() !== session.user.handle) {
    return Response.json({ error: "Confirm with your handle." }, { status: 400 });
  }

  try {
    await deleteAccount(session.user.id);
  } catch {
    return Response.json({ error: "Your account couldn't be deleted, so nothing was removed. Try again." }, { status: 500 });
  }
  await signOut({ redirect: false }).catch(() => {});
  return new Response(null, { status: 204 });
}
