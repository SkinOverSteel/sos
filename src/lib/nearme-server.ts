import "server-only";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { parseStatePois, stateByCode, type Kind, type Poi } from "@/lib/nearme";
import { DATA_BASE, dataUrl } from "@/lib/nearme-data";

// Share one validated state file across its cities. Never retain a failed
// request or a partial export as the permanent result for a state.
const cache = new Map<string, Promise<Poi[]>>();

export function statePois(state: string): Promise<Poi[]> {
  const st = state.toUpperCase();
  let pending = cache.get(st);
  if (!pending) {
    pending = load(st).catch(error => {
      cache.delete(st);
      throw error;
    });
    cache.set(st, pending);
  }
  return pending;
}

async function load(st: string): Promise<Poi[]> {
  const summary = stateByCode(st);
  if (!summary) throw new Error("Unknown state");
  const local = path.join(process.cwd(), "public", "data", "nearme", "pois", st + ".json");
  let data: unknown;
  if (existsSync(local)) {
    data = JSON.parse(readFileSync(local, "utf8"));
  } else if (DATA_BASE.startsWith("http")) {
    // Cache only after validation, so even malformed HTTP 200s can recover.
    const r = await fetch(dataUrl("pois/" + st + ".json"), {signal: AbortSignal.timeout(15000)});
    if (r.status !== 200) throw new Error("State file HTTP " + r.status);
    data = await r.json();
  } else {
    throw new Error("Missing local file. Run the ETL or set NEXT_PUBLIC_NEARME_DATA_BASE.");
  }
  const rows = parseStatePois(data, st);
  if (rows.length !== summary.total) throw new Error("State file and summary counts differ");
  return rows;
}

export async function poisInCity(state: string, city: string, kind: Kind): Promise<Poi[]> {
  return (await statePois(state))
    .filter(p => p.c === city && p.k === kind)
    .sort((a, b) => b.cf - a.cf || a.n.localeCompare(b.n));
}
