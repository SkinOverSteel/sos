import { NextResponse, type NextRequest } from "next/server";

/**
 * Vault gate (Next 16 `proxy`, formerly middleware).
 *
 * 1. Feature flag: unless VAULT_ENABLED === "true", every Vault surface 404s,
 *    so the dark launch exposes nothing (not even the auth endpoints).
 * 2. Optimistic auth: /vault/** without an Auth.js session cookie is sent to
 *    the /vault marketing page. This is a cheap cookie-presence check only;
 *    the real session + entitlement check runs against the database in
 *    requireViewer()/requireMember() on every page and server action.
 *
 * The Open Floor never runs through here (see matcher), so it stays static.
 */

const SESSION_COOKIES = ["authjs.session-token", "__Secure-authjs.session-token"];

/** Vault pages a signed-out visitor may see. */
const PUBLIC_VAULT = new Set(["/vault", "/vault/sign-in", "/vault/sign-in/confirm"]);

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isApi = pathname.startsWith("/api/");

  if (process.env.VAULT_ENABLED !== "true") {
    return isApi
      ? NextResponse.json({ error: "Not found." }, { status: 404 })
      : NextResponse.rewrite(new URL("/_vault-disabled", request.url));
  }

  if (isApi) return NextResponse.next();

  const path = pathname.replace(/\/+$/, "") || "/";
  if (PUBLIC_VAULT.has(path)) return NextResponse.next();

  const hasSession = SESSION_COOKIES.some((name) => request.cookies.has(name));
  if (!hasSession) {
    const to = new URL("/vault", request.url);
    to.searchParams.set("from", path);
    return NextResponse.redirect(to);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/vault",
    "/vault/:path*",
    "/api/auth/:path*",
    "/api/stripe/:path*",
    "/api/discourse/:path*",
    "/api/account/:path*",
  ],
};
