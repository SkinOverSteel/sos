"use client";

import { useActionState } from "react";
import { requestSignIn, type FormState } from "@/app/vault/actions";
import { ErrorState } from "@/components/ErrorState";

export function SignInForm({ callbackUrl }: { callbackUrl?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(requestSignIn, undefined);
  return (
    <form action={action} className="sos-card" style={{ maxWidth: "460px" }}>
      <input type="hidden" name="callbackUrl" value={callbackUrl ?? ""} />
      <div className="sos-vault__field">
        <label className="sos-label" htmlFor="si-email">Email</label>
        <input id="si-email" name="email" type="email" autoComplete="email" required className="sos-field" aria-describedby="si-hint" />
        <p id="si-hint" className="sos-note sos-vault__hint">
          Used to sign you in and for receipts. Never shown to anyone; your handle is your name here.
        </p>
      </div>
      <button type="submit" className="sos-btn sos-btn--primary" disabled={pending}>
        {pending ? "Sending…" : "Email me a sign-in link"}
      </button>
      {state?.error && <ErrorState className="sos-vault__error">{state.error}</ErrorState>}
    </form>
  );
}
