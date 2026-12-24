import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { fileURLToPath } from "node:url";
import { redactQueryErrors } from "@/db/errors";
import * as schema from "@/db/schema";
import { users } from "@/db/schema";
import type { VaultDb } from "@/lib/log-repo/db";

/**
 * An in-memory Postgres (PGlite) with the committed migrations in ./drizzle
 * applied, exactly as `drizzle-kit migrate` applies them to Neon. Tests run
 * against the real schema, constraints and cascades, not a mock.
 */
export async function testDb() {
  // PGlite treats a global `window` as "running in a browser"; the localStorage
  // tests install a fake one, so boot the database without it.
  const g = globalThis as { window?: unknown };
  const stashed = g.window;
  delete g.window;
  try {
    const client = new PGlite();
    redactQueryErrors(); // as src/db/client.ts does
    const db = drizzle(client, { schema });
    await migrate(db, { migrationsFolder: fileURLToPath(new URL("../../../drizzle", import.meta.url)) });
    return { db: db as unknown as VaultDb, client, close: () => client.close() };
  } finally {
    if (stashed !== undefined) g.window = stashed;
  }
}

export async function makeUser(db: VaultDb, handle: string): Promise<string> {
  const [u] = await db
    .insert(users)
    .values({ email: `${handle}@example.test`, handle })
    .returning({ id: users.id });
  return u.id;
}
