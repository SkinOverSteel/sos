"use server";

import { and, eq, isNull } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth, signIn, signOut, type VaultSession } from "@/auth";
import { getDb } from "@/db/client";
import { isDuplicate } from "@/db/errors";
import { entitlements, users } from "@/db/schema";
import { DbLogRepo } from "@/lib/log-repo/db";
import { importRawLog } from "@/lib/log-repo/import-log";
import type { ImportResult } from "@/lib/log-repo/save-to-vault";
import { accountScope, revokeAccess } from "@/lib/vault/session-control";
import { deleteAccount } from "@/lib/vault/account";
import { checkHandle } from "@/lib/vault/handle";
import { allowSignIn, clientIp, pruneThrottle } from "@/lib/vault/throttle";
import {
  LIMITS,
  clip,
  isCategory,
  isIsoDate,
  isResult,
  parseLabs,
  scoreOrNull,
} from "@/lib/vault/protocol-model";
import { getStripe, priceId, type Interval } from "@/lib/vault/stripe";
import { requireMember, requireViewer } from "@/lib/vault/viewer";
import { billingEnabled, vaultEnabled } from "@/lib/vault/flags";

/**
 * Every Vault write. Each action re-checks the session and entitlement from
 * the database (requireMember/requireViewer). Protocol data goes through a
 * DbLogRepo built from that session's user id, which filters every query on
 * it; a protocol id from the client is never trusted alone.
 *
 * Guardrail: no action accepts, stores, or returns a structured dose. The
 * intervention is one free-text field (interventionText).
 */

export type { ImportResult };
export type FormState = { error?: string; ok?: boolean } | undefined;

const today = () => new Date().toISOString().slice(0, 10);
const str = (fd: FormData, k: string) => (typeof fd.get(k) === "string" ? (fd.get(k) as string) : "");

function labsFrom(fd: FormData, prefix: string) {
  const names = fd.getAll(`${prefix}_name`);
  const values = fd.getAll(`${prefix}_value`);
  const units = fd.getAll(`${prefix}_unit`);
  const dates = fd.getAll(`${prefix}_date`);
  return parseLabs(names.map((name, i) => ({ name, value: values[i], unit: units[i], date: dates[i] })));
}

/* ---- auth ---- */

export async function requestSignIn(_: FormState, fd: FormData): Promise<FormState> {
  if (!vaultEnabled()) return { error: "The Vault isn't open yet." };
  const email = clip(fd.get("email"), 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email address." };
  const cb = str(fd, "callbackUrl");
  const redirectTo = cb.startsWith("/vault") || cb.startsWith("/api/discourse/") ? cb : "/vault";
  // Throttle before any email goes out. Over the limit, answer exactly as if
  // the link were sent, so the form can't be used to probe or flood an inbox.
  const db = getDb();
  if (!(await allowSignIn(db, process.env.AUTH_SECRET ?? "", email, clientIp(await headers())))) {
    redirect("/vault/sign-in?sent=1");
  }
  if (Math.random() < 0.02) await pruneThrottle(db).catch(() => {});
  // Redirect ourselves: Auth.js would go through /api/auth/verify-request, which
  // breaks the query string and tells a sent link apart from a throttled one.
  // A failed send usually comes back as a URL carrying ?error=, not as a throw.
  const next: string = await signIn("resend", { email, redirectTo, redirect: false }).catch(() => "?error=");
  if (next.includes("error=")) {
    return { error: "We couldn't send the link just now. Try again in a few minutes." };
  }
  redirect("/vault/sign-in?sent=1");
}

export async function signOutEverywhere(scope: string) {
  const viewer = await requireViewer();
  if (scope !== accountScope(viewer.id)) redirect("/vault/account");
  await revokeAccess(getDb(), viewer.id);
  await signOut({ redirectTo: "/vault/sign-in" });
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
    // First choice only (the IS NULL guard); later changes go through changeHandle.
    await getDb()
      .update(users)
      .set({ handle: result.handle })
      .where(and(eq(users.id, userId), isNull(users.handle)));
  } catch (err) {
    if (isDuplicate(err)) return { error: "That handle is taken." };
    throw err;
  }
  const next = str(fd, "next");
  redirect(next.startsWith("/vault") ? next : "/vault");
}

/** /vault/account: pick a new handle. The community isn't open, so there are no posts to re-attribute. */
export async function changeHandle(_: FormState, fd: FormData): Promise<FormState> {
  const v = await requireViewer();
  const result = checkHandle(str(fd, "handle"));
  if (!result.ok) return { error: result.reason };
  if (result.handle === v.handle) return { ok: true };
  try {
    await getDb().update(users).set({ handle: result.handle }).where(eq(users.id, v.id));
  } catch (err) {
    if (isDuplicate(err)) return { error: "That handle is taken." };
    throw err;
  }
  revalidatePath("/vault", "layout");
  return { ok: true };
}

/* ---- protocols: every read and write goes through DbLogRepo ---- */

/** The signed-in member's repository. The user id comes from the session, never the client. */
async function memberRepo() {
  const v = await requireMember();
  return new DbLogRepo(getDb(), v.id);
}

function done(id: string) {
  revalidatePath(`/vault/protocols/${id}`);
  revalidatePath("/vault");
}

export async function createProtocol(fd: FormData) {
  const repo = await memberRepo();
  const category = str(fd, "category");
  const id = await repo.create({
    title: clip(fd.get("title"), LIMITS.title),
    goal: clip(fd.get("goal"), LIMITS.goal),
    interventionCategory: isCategory(category) ? category : null,
  });
  redirect(`/vault/protocols/${id}`);
}

export async function updateProtocol(id: string, fd: FormData) {
  const repo = await memberRepo();
  const category = str(fd, "category");
  const started = str(fd, "startedAt");
  const ok = await repo.update(id, {
    title: clip(fd.get("title"), LIMITS.title),
    goal: clip(fd.get("goal"), LIMITS.goal),
    interventionCategory: isCategory(category) ? category : null,
    interventionText: clip(fd.get("interventionText"), LIMITS.intervention),
    startedAt: isIsoDate(started) ? started : null,
  });
  if (!ok) redirect("/vault");
  done(id);
}

export async function saveBaseline(id: string, fd: FormData) {
  const repo = await memberRepo();
  const d = str(fd, "date");
  const ok = await repo.saveBaseline(id, {
    date: isIsoDate(d) ? d : today(),
    iief5: scoreOrNull(str(fd, "iief5"), 5, 25),
    notes: clip(fd.get("notes"), LIMITS.notes),
    labs: labsFrom(fd, "lab"),
  });
  if (!ok) redirect("/vault");
  done(id);
}

export async function addCheckIn(id: string, _: FormState, fd: FormData): Promise<FormState> {
  const repo = await memberRepo();
  const firmness = scoreOrNull(str(fd, "firmness"), 1, 5);
  const confidence = scoreOrNull(str(fd, "confidence"), 1, 5);
  if (!firmness || !confidence) return { error: "Rate both items, 1 to 5." };
  const d = str(fd, "date");
  const added = await repo.addCheckIn(id, {
    date: isIsoDate(d) ? d : today(),
    firmness,
    confidence,
    sideEffects: clip(fd.get("sideEffects"), LIMITS.sideEffects),
    notes: clip(fd.get("notes"), LIMITS.notes),
  });
  if (!added) return { error: "That check-in wasn't saved: the protocol is missing or has reached its check-in limit." };
  done(id);
  return { ok: true };
}

export async function deleteCheckIn(id: string, checkInId: string) {
  const repo = await memberRepo();
  await repo.deleteCheckIn(id, checkInId);
  done(id);
}

export async function saveOutcome(id: string, fd: FormData) {
  const repo = await memberRepo();
  const d = str(fd, "date");
  const r = str(fd, "result");
  const ok = await repo.saveOutcome(id, {
    date: isIsoDate(d) ? d : today(),
    result: isResult(r) ? r : "unchanged",
    iief5: scoreOrNull(str(fd, "iief5"), 5, 25),
    summary: clip(fd.get("summary"), LIMITS.summary),
    labs: labsFrom(fd, "olab"),
  });
  if (!ok) redirect("/vault");
  done(id);
}

export async function reopenProtocol(id: string) {
  const repo = await memberRepo();
  if (!(await repo.reopen(id))) redirect("/vault");
  done(id);
}

export async function deleteProtocol(id: string) {
  // Deleting your own record never needs a membership.
  const v = await requireViewer();
  const repo = new DbLogRepo(getDb(), v.id);
  await repo.remove(id);
  revalidatePath("/vault");
  redirect("/vault");
}

/* ---- Save to Vault: browser log → account ---- */

export async function importLocalLog(scope: string, json: string): Promise<ImportResult> {
  const viewer = await requireMember();
  if (scope !== accountScope(viewer.id)) {
    return { ok: false, error: "The signed-in account changed. Reload and check the account before saving." };
  }
  const result = await importRawLog(new DbLogRepo(getDb(), viewer.id), json);
  if (result.ok) revalidatePath("/vault");
  return result;
}

/* ---- billing ---- */

async function origin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "skinoversteel.com";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function startCheckout(interval: Interval) {
  if (!billingEnabled()) redirect("/vault");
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
    success_url: `${base}/vault/welcome/billing?session_id={CHECKOUT_SESSION_ID}`,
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
    return { error: "Your account couldn't be deleted, so your records are still here. Try again in a minute." };
  }
  await signOut({ redirect: false }).catch(() => {});
  redirect("/vault?deleted=1");
}

function normalize(s: string) {
  return s.trim().toLowerCase();
}
