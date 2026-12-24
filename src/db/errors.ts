import { PgPreparedQuery } from "drizzle-orm/pg-core";

/**
 * What a failed query is allowed to say. Drizzle's own error puts the SQL and
 * every parameter in its message, and Next writes uncaught errors to the server
 * log: a database hiccup while saving a check-in would log the member's health
 * notes, and one during sign-in their email. This keeps only the Postgres (or
 * network) error code and the constraint name.
 */
export class QueryError extends Error {
  readonly code?: string;
  readonly constraint?: string;
  constructor(cause: unknown) {
    const { code, constraint_name, constraint } = (cause ?? {}) as Record<string, unknown>;
    super(`Database query failed (${typeof code === "string" ? code : "no code"}).`);
    this.name = "QueryError";
    if (typeof code === "string") this.code = code;
    const name = constraint_name ?? constraint;
    if (typeof name === "string") this.constraint = name;
  }
}

/** Postgres unique_violation. */
export function isDuplicate(err: unknown): boolean {
  return err instanceof QueryError && err.code === "23505";
}

type Runner = (this: unknown, ...args: unknown[]) => Promise<unknown>;
const proto = PgPreparedQuery.prototype as unknown as { queryWithCache: Runner & { redacted?: true } };

/** Every Drizzle query on every driver runs through this one method. */
export function redactQueryErrors(): void {
  const run = proto.queryWithCache;
  if (run.redacted) return;
  const redacted: Runner & { redacted?: true } = async function (...args) {
    try {
      return await run.apply(this, args);
    } catch (err) {
      throw new QueryError((err as { cause?: unknown }).cause ?? err);
    }
  };
  redacted.redacted = true;
  proto.queryWithCache = redacted;
}
