/**
 * The Vault ships dark. Nothing under /vault, /api/auth, /api/stripe,
 * /api/discourse or /api/account answers, and the Log shows no Vault button,
 * unless VAULT_ENABLED is exactly "true". The check reads the server env, so
 * it is evaluated per request in proxy.ts and in server components.
 */
export function vaultEnabled(): boolean {
  return process.env.VAULT_ENABLED === "true";
}
