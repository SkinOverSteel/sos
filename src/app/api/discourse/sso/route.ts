import { NextResponse } from "next/server";
import { getViewer } from "@/lib/vault/viewer";
import { buildOutbound, isAllowedReturn, parseInbound, verify } from "@/lib/vault/discourse";

/**
 * DiscourseConnect provider endpoint (stub: no live forum is wired yet).
 * Env: DISCOURSE_CONNECT_SECRET, DISCOURSE_URL (the forum origin).
 *
 * Flow: the forum redirects here with ?sso&sig; we verify the signature,
 * require a signed-in Vault member with a handle, and redirect back with a
 * signed payload carrying the opaque id and handle only (see discourse.ts for
 * why an email-shaped relay address is included).
 */
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const secret = process.env.DISCOURSE_CONNECT_SECRET;
  const forum = process.env.DISCOURSE_URL;
  if (!secret || !forum) return NextResponse.json({ error: "Community sign-in isn't open yet." }, { status: 503 });

  const url = new URL(request.url);
  const sso = url.searchParams.get("sso") ?? "";
  const sig = url.searchParams.get("sig") ?? "";
  if (!sso || !verify(sso, sig, secret)) return NextResponse.json({ error: "Bad signature." }, { status: 403 });

  const inbound = parseInbound(sso);
  if (!inbound || !isAllowedReturn(inbound.returnSsoUrl, forum)) {
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }

  const viewer = await getViewer();
  if (!viewer) {
    const back = `/api/discourse/sso?${url.searchParams.toString()}`;
    return NextResponse.redirect(new URL(`/vault/sign-in?callbackUrl=${encodeURIComponent(back)}`, request.url));
  }
  if (!viewer.handle) return NextResponse.redirect(new URL("/vault/welcome", request.url));
  if (!viewer.member) return NextResponse.redirect(new URL("/vault", request.url));

  const out = buildOutbound({ nonce: inbound.nonce, userId: viewer.id, handle: viewer.handle }, secret);
  const dest = new URL(inbound.returnSsoUrl);
  dest.searchParams.set("sso", out.sso);
  dest.searchParams.set("sig", out.sig);
  return NextResponse.redirect(dest);
}
