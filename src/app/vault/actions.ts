"use server";

import { and, eq, isNull, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth, signIn, signOut, type VaultSession } from "@/auth";
import { getDb } from "@/db/client";
import { baselines, checkIns, entitlements, outcomes, protocols, users } from "@/db/schema";
import { parseImport } from "@/lib/log";
import { deleteAccount } from "@/lib/vault/account";
import { checkHandle } from "@/lib/vault/handle";
import {
  LIMITS,
  clip,
  isCategory,
  isIsoDate,
  isResult,
  parseLabs,
  planImport,
  scoreOrNull,
  weeksSince,
} from "@/lib/vault/protocol-model";
import { getStripe, priceId, type Interval } from "@/lib/vault/stripe";
import { requireMember, requireViewer } from "@/lib/vault/viewer";
import { vaultEnabled } from "@/lib/vault/flags";

/**
 * Every Vault write. Each action re-checks the session and entitlement from
 * the database (requireMember/requireViewer) and scopes every query to the
 * caller's user id; a protocol id from the client is never trusted alone.
 *
 * Guardrail: no action accepts, stores, or returns a structured dose. The
 * intervention is one free-text field (interventionText).
 */

export type FormState = { error?: string; ok?: boolean } | undefined;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const today = () => new Date().toISOString().slice(0, 10);
const str = (fd: FormData, k: string) => (typeof fd.get(k) === "string" ? (fd.get(k) as string) : "");

async function ownProtocol(userId: string, id: string) {
  if (!UUID.test(id)) redirect("/vault");
  const [p] = await getDb()
    .select()
    .from(protocols)
    .where(and(eq(protocols.id, id), eq(protocols.userId, userId)));
  if (!p) redirect("/vault");
  return p;
}

function labsFrom(fd: FormData, prefix: string) {
  const names = fd.getAll(`${prefix}_name`);
  const values = fd.getAll(`${prefix}_value`);
  const units = fd.getAll(`${prefix}_unit`);
  const dates = fd.getAll(`${prefix}_date`);
  return parseLabs(names.map((name, i) => ({ name, value: values[i], unit: units[i], date: dates[i] })));
}

async function touch(id: string) {
  await getDb().update(protocols).set({ updatedAt: new Date() }).where(eq(protocols.id, id));
  revalidatePath(`/vault/protocols/${id}`);
}

/* ---- auth ---- */

export async function requestSignIn(_: FormState, fd: FormData): Promise<FormState> {
  if (!vaultEnabled()) return { error: "The Vault isn't open yet." };
  const email = clip(fd.get("email"), 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email address." };
  const cb = str(fd, "callbackUrl");
  const redirectTo = cb.startsWith("/vault") || cb.startsWith("/api/discourse/") ? cb : "/vault";
  // signIn throws a redirect to the "check your email" page on success.
  await signIn("resend", { email, redirectTo });
  return { ok: true };
}

export async function signOutAction() {
  await signOut({ redirectTo: "/vault" });
}

export async function chooseHandle(_: FormState, fd: FormData): Promise<FormState> {
  if (!vaultEnabled()) return { error: "The Vault isn't open yet." };
  const session = (await auth()) as VaultSession | null;
  const userId = session?.user?.id;
  if (!userId) redirect("/vault/sign-in");

  const result = checkHandle(str(fd, "handle"));
  if (!result.ok) return { error: result.reason };
  try {
    // Set once, at signup. A handle is how other members know you; changing it
    // later would silently rename your posts, so it isn't offered.
    await getDb()
      .update(users)
      .set({ handle: result.handle })
      .where(and(eq(users.id, userId), isNull(users.handle)));
  } catch (err) {
    if ((err as { code?: string }).code === "23505") return { error: "That handle is taken." };
    throw err;
  }
  const next = str(fd, "next");
  redirect(next.startsWith("/vault") ? next : "/vault");
}

/* ---- protocols ---- */

export async function createProtocol(fd: FormData) {
  const v = await requireMember();
  const category = str(fd, "category");
  const [p] = await getDb()
    .insert(protocols)
    .values({
      userId: v.id,
      title: clip(fd.get("title"), LIMITS.title) || "Untitled protocol",
      goal: clip(fd.get("goal"), LIMITS.goal),
      interventionCategory: isCategory(category) ? category : null,
    })
    .returning({ id: protocols.id });
  await getDb().insert(baselines).values({ protocolId: p.id, date: today() });
  redirect(`/vault/protocols/${p.id}`);
}

export async function updateProtocol(id: string, fd: FormData) {
  const v = await requireMember();
  const p = await ownProtocol(v.id, id);
  const category = str(fd, "category");
  const started = str(fd, "startedAt");
  const startedAt = isIsoDate(started) ? started : null;
  const interventionText = clip(fd.get("interventionText"), LIMITS.intervention);
  await getDb()
    .update(protocols)
    .set({
      title: clip(fd.get("title"), LIMITS.title) || p.title,
      goal: clip(fd.get("goal"), LIMITS.goal),
      interventionCategory: isCategory(category) ? category : null,
      interventionText,
      startedAt,
      status: p.status === "closed" ? "closed" : startedAt || interventionText ? "active" : "baseline",
    })
    .where(eq(protocols.id, p.id));
  // Weeks are derived from the start date (same rule as weeksSince); keep them in step when it moves.
  if (startedAt !== p.startedAt) {
    await getDb()
      .update(checkIns)
      .set({
        week: startedAt
          ? sql`CASE WHEN ${checkIns.date} < ${startedAt}::date THEN 0 ELSE (${checkIns.date} - ${startedAt}::date) / 7 + 1 END`
          : 0,
      })
      .where(eq(checkIns.protocolId, p.id));
  }
  await touch(p.id);
}

export async function saveBaseline(id: string, fd: FormData) {
  const v = await requireMember();
  const p = await ownProtocol(v.id, id);
  const d = str(fd, "date");
  const row = {
    date: isIsoDate(d) ? d : today(),
    iief5: scoreOrNull(str(fd, "iief5"), 5, 25),
    notes: clip(fd.get("notes"), LIMITS.notes),
    labs: labsFrom(fd, "lab"),
  };
  await getDb()
    .insert(baselines)
    .values({ protocolId: p.id, ...row })
    .onConflictDoUpdate({ target: baselines.protocolId, set: row });
  await touch(p.id);
}

export async function addCheckIn(id: string, _: FormState, fd: FormData): Promise<FormState> {
  const v = await requireMember();
  const p = await ownProtocol(v.id, id);
  const firmness = scoreOrNull(str(fd, "firmness"), 1, 5);
  const confidence = scoreOrNull(str(fd, "confidence"), 1, 5);
  if (!firmness || !confidence) return { error: "Rate both items, 1 to 5." };
  const d = str(fd, "date");
  const date = isIsoDate(d) ? d : today();
  const [{ n }] = await getDb()
    .select({ n: sql<number>`count(*)::int` })
    .from(checkIns)
    .where(eq(checkIns.protocolId, p.id));
  if (n >= LIMITS.checkIns) return { error: "This protocol has reached its check-in limit." };
  await getDb()
    .insert(checkIns)
    .values({
      protocolId: p.id,
      date,
      week: weeksSince(p.startedAt, date),
      metrics: { firmness, confidence, sideEffects: clip(fd.get("sideEffects"), LIMITS.sideEffects) },
      notes: clip(fd.get("notes"), LIMITS.notes),
    });
  await touch(p.id);
  return { ok: true };
}

export async function deleteCheckIn(id: string, checkInId: string) {
  const v = await requireMember();
  const p = await ownProtocol(v.id, id);
  if (!UUID.test(checkInId)) return;
  await getDb()
    .delete(checkIns)
    .where(and(eq(checkIns.id, checkInId), eq(checkIns.protocolId, p.id)));
  await touch(p.id);
}

export async function saveOutcome(id: string, fd: FormData) {
  const v = await requireMember();
  const p = await ownProtocol(v.id, id);
  const d = str(fd, "date");
  const r = str(fd, "result");
  const row = {
    date: isIsoDate(d) ? d : today(),
    result: isResult(r) ? r : "unchanged",
    iief5: scoreOrNull(str(fd, "iief5"), 5, 25),
    summary: clip(fd.get("summary"), LIMITS.summary),
    labs: labsFrom(fd, "olab"),
  };
  await getDb()
    .insert(outcomes)
    .values({ protocolId: p.id, ...row })
    .onConflictDoUpdate({ target: outcomes.protocolId, set: row });
  await getDb().update(protocols).set({ status: "closed" }).where(eq(protocols.id, p.id));
  await touch(p.id);
}

export async function reopenProtocol(id: string) {
  const v = await requireMember();
  const p = await ownProtocol(v.id, id);
  await getDb().delete(outcomes).where(eq(outcomes.protocolId, p.id));
  await getDb()
    .update(protocols)
    .set({ status: p.startedAt || p.interventionText ? "active" : "baseline" })
    .where(eq(protocols.id, p.id));
  await touch(p.id);
}

export async function deleteProtocol(id: string) {
  const v = await requireMember();
  const p = await ownProtocol(v.id, id);
  await getDb().delete(protocols).where(eq(protocols.id, p.id));
  revalidatePath("/vault");
  redirect("/vault");
}

/* ---- Save to Vault: browser log → account ---- */

export type ImportResult = { ok: true; protocolId: string } | { ok: false; error: string };

export async function importLocalLog(json: string): Promise<ImportResult> {
  const v = await requireMember();
  if (typeof json !== "string" || json.length > 2_000_000) return { ok: false, error: "That log is too large to import." };
  const log = parseImport(json);
  if (!log) return { ok: false, error: "This browser's log couldn't be read, so nothing was imported." };
  const plan = planImport(log);

  const protocolId = await getDb().transaction(async (tx) => {
    const [p] = await tx
      .insert(protocols)
      .values({ userId: v.id, ...plan.protocol })
      .returning({ id: protocols.id });
    await tx.insert(baselines).values({ protocolId: p.id, ...plan.baseline });
    if (plan.checkIns.length) {
      await tx.insert(checkIns).values(plan.checkIns.map((c) => ({ protocolId: p.id, ...c })));
    }
    if (plan.outcome) await tx.insert(outcomes).values({ protocolId: p.id, ...plan.outcome });
    return p.id;
  });
  revalidatePath("/vault");
  return { ok: true, protocolId };
}

/* ---- billing ---- */

async function origin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "skinoversteel.com";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function startCheckout(interval: Interval) {
  const v = await requireViewer();
  if (v.member) redirect("/vault");
  const price = priceId(interval);
  if (!price) redirect("/vault?billing=unavailable");

  const db = getDb();
  const stripe = getStripe();
  let customer = v.entitlement?.stripeCustomerId ?? null;
  if (!customer) {
    // Email is shared with Stripe for receipts only; the handle is not.
    const [u] = await db.select({ email: users.email }).from(users).where(eq(users.id, v.id));
    const c = await stripe.customers.create({ email: u.email, metadata: { user_id: v.id } });
    customer = c.id;
    await db
      .insert(entitlements)
      .values({ userId: v.id, stripeCustomerId: customer, status: "none" })
      .onConflictDoUpdate({ target: entitlements.userId, set: { stripeCustomerId: customer } });
  }

  const base = await origin();
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer,
    client_reference_id: v.id,
    line_items: [{ price, quantity: 1 }],
    subscription_data: { metadata: { user_id: v.id } },
    allow_promotion_codes: true,
    success_url: `${base}/vault?welcome=1`,
    cancel_url: `${base}/vault`,
  });
  if (!session.url) redirect("/vault?billing=unavailable");
  redirect(session.url);
}

export async function openPortal() {
  const v = await requireViewer();
  const customer = v.entitlement?.stripeCustomerId;
  if (!customer) redirect("/vault/account");
  const portal = await getStripe().billingPortal.sessions.create({
    customer,
    return_url: `${await origin()}/vault/account`,
  });
  redirect(portal.url);
}

/* ---- account deletion ---- */

export async function deleteAccountAction(_: FormState, fd: FormData): Promise<FormState> {
  const v = await requireViewer();
  if (normalize(str(fd, "confirm")) !== v.handle) {
    return { error: "Type your handle exactly to confirm." };
  }
  try {
    await deleteAccount(v.id);
  } catch {
    return { error: "Billing couldn't be closed, so nothing was deleted. Try again in a minute." };
  }
  await signOut({ redirect: false }).catch(() => {});
  redirect("/vault?deleted=1");
}

function normalize(s: string) {
  return s.trim().toLowerCase();
}
