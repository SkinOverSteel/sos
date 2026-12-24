import "server-only";
import postgres from "postgres";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { redactQueryErrors } from "./errors";
import * as schema from "./schema";

/**
 * One postgres.js connection pool per server instance, shared with the rest of
 * the app's Postgres use (near-me submissions). Point DATABASE_URL at Neon's
 * *pooled* connection string; `prepare: false` keeps it compatible with
 * PgBouncer transaction pooling.
 */
let instance: PostgresJsDatabase<typeof schema> | null = null;

export function getDb(): PostgresJsDatabase<typeof schema> {
  if (instance) return instance;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set; the Vault needs Postgres.");
  const client = postgres(url, {
    max: 3,
    prepare: false,
    ssl: url.includes("localhost") || url.includes("127.0.0.1") ? false : "require",
  });
  redactQueryErrors();
  instance = drizzle(client, { schema });
  return instance;
}

export type Db = ReturnType<typeof getDb>;
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
