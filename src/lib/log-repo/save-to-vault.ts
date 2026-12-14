/**
 * "Save to Vault": move this browser's log into the member's account.
 *
 * Order matters, and is the whole point of this module:
 *   1. read the browser copy as-is;
 *   2. send it to the server, which validates it and writes it in one
 *      transaction (importLocalLog → DbLogRepo.importPlan);
 *   3. only if the server says the write succeeded, AND the browser copy is
 *      still byte-for-byte what was sent (no other tab edited it meanwhile),
 *      delete the browser copy.
 * Any failure, thrown or returned, leaves the browser copy untouched.
 *
 * Plain functions with the storage and the server call injected, so the
 * flow is unit-tested without a browser or a database.
 */

export type ImportResult = { ok: true; protocolId: string; created: boolean } | { ok: false; error: string };
export type SaveToVaultResult = ImportResult & { cleared: boolean };

export type LocalSource = { readRaw(): string | null | undefined; clear(): void };

export async function saveLocalToVault(
  local: LocalSource,
  send: (raw: string) => Promise<ImportResult>,
): Promise<SaveToVaultResult> {
  const raw = local.readRaw();
  if (raw === undefined) return { ok: false, error: "Browser storage is unavailable. Check your privacy settings.", cleared: false };
  if (!raw) return { ok: false, error: "No log found in this browser.", cleared: false };

  let result: ImportResult;
  try {
    result = await send(raw);
  } catch {
    return { ok: false, error: "We could not confirm the save. Your browser copy is untouched. Check your Vault before retrying.", cleared: false };
  }
  if (!result.ok) return { ...result, cleared: false };

  try {
    if (local.readRaw() !== raw) return { ...result, cleared: false };
    local.clear();
    return { ...result, cleared: local.readRaw() === null };
  } catch {
    return { ...result, cleared: false };
  }
}
