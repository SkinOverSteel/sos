import { sql } from "drizzle-orm";
import {
  check,
  date,
  index,
  integer,
  jsonb,
  pgSchema,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * The Vault's tables, in their own Postgres schema so they never mix with the
 * near-me moderation tables that share DATABASE_URL.
 *
 * Privacy rules this schema enforces by construction:
 * - No real-name, avatar, phone or address column exists anywhere.
 * - `users.email` is for login only; no UI reads it.
 * - Every row a member owns hangs off `users.id` with ON DELETE CASCADE, so
 *   deleting the users row is a complete hard delete (see deleteAccount).
 * - No dosing columns. An intervention is one free-text field in the member's
 *   own words; there is no dose, unit, frequency or route column to fill.
 */
export const vault = pgSchema("vault");

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const users = vault.table(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /**
     * Pseudonymous public name, stored lowercase (the CHECK enforces it, so the
     * unique index is effectively case-insensitive). Null until the member
     * picks one at /vault/welcome.
     */
    handle: text("handle"),
    email: text("email").notNull(),
    emailVerified: timestamp("email_verified", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("users_email_key").on(sql`lower(${t.email})`),
    uniqueIndex("users_handle_key").on(t.handle),
    check("users_handle_shape", sql`${t.handle} IS NULL OR ${t.handle} ~ '^[a-z0-9][a-z0-9_-]{2,23}$'`),
  ],
);

/** Auth.js database sessions: deleting a user revokes every session at once. */
export const sessions = vault.table(
  "sessions",
  {
    sessionToken: text("session_token").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expires: timestamp("expires", { withTimezone: true }).notNull(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

/** Auth.js magic-link tokens. Stored hashed by Auth.js; identifier is the email. */
export const verificationTokens = vault.table(
  "verification_tokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { withTimezone: true }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.identifier, t.token] })],
);

export const entitlements = vault.table("entitlements", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  /** "vault" today; room for a future tier without a migration. */
  tier: text("tier").notNull().default("vault"),
  /** Unused since paid billing was removed; kept so no migration is needed. */
  stripeCustomerId: text("stripe_customer_id").unique(),
  stripeSubscriptionId: text("stripe_subscription_id"),
  /** "active" grants access (see hasVaultAccess); the default "none" doesn't. */
  status: text("status").notNull().default("none"),
  /** Unused, as above. */
  currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const protocols = vault.table(
  "protocols",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    goal: text("goal").notNull().default(""),
    /** baseline | active | closed */
    status: text("status").notNull().default("baseline"),
    /** ISO date the intervention started (YYYY-MM-DD). */
    startedAt: date("started_at", { mode: "string" }),
    /** One of the Log's INTERVENTION categories; drives the category evidence grade. */
    interventionCategory: text("intervention_category"),
    /** Free text, the member's own words. No structured dose fields exist. */
    interventionText: text("intervention_text").notNull().default(""),
    /**
     * Set only on protocols created by "Save to Vault": an opaque key derived
     * from the browser log's creation time, so a retried or double-clicked
     * import returns the protocol it already made instead of a duplicate.
     */
    importKey: text("import_key"),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("protocols_user_idx").on(t.userId),
    uniqueIndex("protocols_user_import_key").on(t.userId, t.importKey),
    check("protocols_status", sql`${t.status} IN ('baseline', 'active', 'closed')`),
  ],
);

export type LabEntry = { name: string; value: string; unit: string; date: string };

export const baselines = vault.table(
  "baselines",
  {
    protocolId: uuid("protocol_id")
      .primaryKey()
      .references(() => protocols.id, { onDelete: "cascade" }),
    /** ISO date the baseline was recorded. */
    date: date("date", { mode: "string" }).notNull(),
    labs: jsonb("labs").$type<LabEntry[]>().notNull().default([]),
    iief5: integer("iief5"),
    notes: text("notes").notNull().default(""),
  },
  (t) => [check("baselines_iief5", sql`${t.iief5} IS NULL OR ${t.iief5} BETWEEN 5 AND 25`)],
);

export type CheckInMetrics = {
  /** IIEF-5 item 2 anchor, 1–5. */
  firmness: number;
  /** IIEF-5 item 1 anchor, 1–5. */
  confidence: number;
  /** Member's words. */
  sideEffects: string;
};

export const checkIns = vault.table(
  "check_ins",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    protocolId: uuid("protocol_id")
      .notNull()
      .references(() => protocols.id, { onDelete: "cascade" }),
    /** ISO date of the check-in. */
    date: date("date", { mode: "string" }).notNull(),
    /** Whole weeks since the intervention started; 0 before it starts. */
    week: integer("week").notNull(),
    metrics: jsonb("metrics").$type<CheckInMetrics>().notNull(),
    notes: text("notes").notNull().default(""),
    createdAt: createdAt(),
  },
  (t) => [index("check_ins_protocol_idx").on(t.protocolId, t.date)],
);

export const outcomes = vault.table(
  "outcomes",
  {
    protocolId: uuid("protocol_id")
      .primaryKey()
      .references(() => protocols.id, { onDelete: "cascade" }),
    date: date("date", { mode: "string" }).notNull(),
    /** improved | unchanged | worse | stopped */
    result: text("result").notNull(),
    iief5: integer("iief5"),
    summary: text("summary").notNull().default(""),
    labs: jsonb("labs").$type<LabEntry[]>().notNull().default([]),
  },
  (t) => [
    check("outcomes_result", sql`${t.result} IN ('improved', 'unchanged', 'worse', 'stopped')`),
    check("outcomes_iief5", sql`${t.iief5} IS NULL OR ${t.iief5} BETWEEN 5 AND 25`),
  ],
);

/**
 * Sign-in throttle: fixed-window counters for magic-link requests. `key` is an
 * HMAC of "email:<address>" or "ip:<address>" under AUTH_SECRET, never the
 * raw value, so the table holds no email or IP. Rows older than a day are
 * pruned. Not owned by any member, so not part of account deletion.
 */
export const authThrottle = vault.table("auth_throttle", {
  key: text("key").primaryKey(),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull().defaultNow(),
  count: integer("count").notNull().default(0),
});

/** Unused since paid billing was removed; kept so no migration is needed. Holds no member data. */
export const stripeEvents = vault.table("stripe_events", {
  id: text("id").primaryKey(),
  receivedAt: timestamp("received_at", { withTimezone: true }).notNull().defaultNow(),
});

export type User = typeof users.$inferSelect;
export type Protocol = typeof protocols.$inferSelect;
export type Baseline = typeof baselines.$inferSelect;
export type CheckInRow = typeof checkIns.$inferSelect;
export type OutcomeRow = typeof outcomes.$inferSelect;
export type Entitlement = typeof entitlements.$inferSelect;
