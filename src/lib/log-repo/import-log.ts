import { createHash } from "node:crypto";
import { parseImport } from "@/lib/log";
import { planImport } from "@/lib/vault/protocol-model";
import type { DbLogRepo } from "./db";
import type { ImportResult } from "./save-to-vault";

/**
 * Server half of "Save to Vault": validate the browser's raw sos.log.v1 JSON
 * (never trusting the client's shape), map it to rows, and write it once for
 * this member. The importLocalLog server action is a thin wrapper around this.
 */
export async function importRawLog(repo: DbLogRepo, json: unknown): Promise<ImportResult> {
  if (typeof json !== "string" || json.length > 2_000_000) return { ok: false, error: "That log is too large to import." };
  const log = parseImport(json);
  if (!log) return { ok: false, error: "This browser's log couldn't be read, so nothing was imported." };
  // Timestamps alone cannot distinguish edits made from the same snapshot.
  const key = "local:v2:" + createHash("sha256").update(JSON.stringify(log)).digest("hex");
  const { id, created } = await repo.importPlan(planImport(log), key);
  return { ok: true, protocolId: id, created };
}
