import { handlers } from "@/auth";

/**
 * GET only: the emailed link lands on /api/auth/callback/resend. Sign-in and
 * sign-out run in server actions. Auth.js's own POST endpoints stay closed
 * because POST /api/auth/signin/resend would send mail without passing the
 * throttle in requestSignIn.
 */
export const { GET } = handlers;
