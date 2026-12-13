import "server-only";
import { getDb } from "@/db/client";
import { DbLogRepo } from "@/lib/log-repo/db";
import type { ProtocolRecord } from "@/lib/log-repo/types";

/** Everything one protocol page or export needs, scoped to its owner. Null if not theirs. */
export async function loadProtocol(userId: string, id: string) {
  const record = await new DbLogRepo(getDb(), userId).get(id);
  if (!record) return null;
  const { baseline, checkIns, outcome } = record;
  return { protocol: record, baseline, checkIns, outcome };
}

export type LoadedProtocol = { protocol: ProtocolRecord } & Pick<ProtocolRecord, "baseline" | "checkIns" | "outcome">;
