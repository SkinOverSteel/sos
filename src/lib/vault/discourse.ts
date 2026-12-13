import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * DiscourseConnect (formerly Discourse SSO), provider side.
 * Spec: https://meta.discourse.org/t/discourseconnect-official-single-sign-on-for-discourse-sso/13045
 *
 * Inbound: ?sso=<base64 payload>&sig=<hex HMAC-SHA256(sso, secret)>, payload
 * carries `nonce` and `return_sso_url`. Outbound: the same shape, signed, with
 * the member's identity.
 *
 * Pseudonymity: we send the opaque user id as external_id and the handle as
 * username/name. DiscourseConnect refuses a payload without an email, so we
 * send a non-routable relay address under the reserved .invalid TLD (RFC 2606)
 * and require_activation=false. The forum must run with outbound email to
 * members disabled; it never learns the real address.
 */

export function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

export function verify(payload: string, sig: string, secret: string): boolean {
  if (!/^[0-9a-f]{64}$/i.test(sig)) return false;
  const expected = Buffer.from(sign(payload, secret), "hex");
  const given = Buffer.from(sig, "hex");
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export type InboundRequest = { nonce: string; returnSsoUrl: string };

export function parseInbound(sso: string): InboundRequest | null {
  let params: URLSearchParams;
  try {
    params = new URLSearchParams(Buffer.from(sso, "base64").toString("utf8"));
  } catch {
    return null;
  }
  const nonce = params.get("nonce");
  const returnSsoUrl = params.get("return_sso_url");
  if (!nonce || !returnSsoUrl) return null;
  return { nonce, returnSsoUrl };
}

export function relayEmail(userId: string): string {
  return `u-${userId}@relay.invalid`;
}

export function buildOutbound(
  args: { nonce: string; userId: string; handle: string },
  secret: string,
): { sso: string; sig: string } {
  const params = new URLSearchParams({
    nonce: args.nonce,
    external_id: args.userId,
    username: args.handle,
    name: args.handle,
    email: relayEmail(args.userId),
    require_activation: "false",
    suppress_welcome_message: "true",
  });
  const sso = Buffer.from(params.toString(), "utf8").toString("base64");
  return { sso, sig: sign(sso, secret) };
}

/** The return URL must be on the configured forum, never an attacker's host. */
export function isAllowedReturn(returnSsoUrl: string, forumBase: string): boolean {
  try {
    const r = new URL(returnSsoUrl);
    const f = new URL(forumBase);
    return r.protocol === "https:" && r.origin === f.origin;
  } catch {
    return false;
  }
}
