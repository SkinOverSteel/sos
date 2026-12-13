import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { baselines, checkIns, outcomes, protocols } from "@/db/schema";

/** Everything one protocol page or export needs, scoped to its owner. Null if not theirs. */
export async function loadProtocol(userId: string, id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const db = getDb();
  const [p] = await db
    .select()
    .from(protocols)
    .where(and(eq(protocols.id, id), eq(protocols.userId, userId)));
  if (!p) return null;
  const [[baseline], checks, [outcome]] = await Promise.all([
    db.select().from(baselines).where(eq(baselines.protocolId, p.id)),
    db.select().from(checkIns).where(eq(checkIns.protocolId, p.id)).orderBy(asc(checkIns.date), asc(checkIns.createdAt)),
    db.select().from(outcomes).where(eq(outcomes.protocolId, p.id)),
  ]);
  return { protocol: p, baseline: baseline ?? null, checkIns: checks, outcome: outcome ?? null };
}

export type LoadedProtocol = NonNullable<Awaited<ReturnType<typeof loadProtocol>>>;
