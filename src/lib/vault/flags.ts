/**
 * The Vault ships dark. Nothing under /vault, /api/auth, /api/stripe,
 * /api/discourse or /api/account answers, and the Log shows no Vault button,
 * unless VAULT_ENABLED is exactly "true". The check reads the server env, so
 * it is evaluated per request in proxy.ts and in server components.
 */
export function vaultEnabled(): boolean {
  return process.env.VAULT_ENABLED === "true";
}

/**
 * Billing ships dark too, separately from the Vault. With VAULT_BILLING_ENABLED
 * not exactly "true", the Vault is free: every member who picks a handle gets
 * a "founding" entitlement (kept for good, see hasVaultAccess), Checkout and
 * the Stripe webhook answer 404, and no price is shown anywhere.
 */
export function billingEnabled(): boolean {
  return process.env.VAULT_BILLING_ENABLED === "true";
}
