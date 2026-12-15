"use client";

import { useActionState } from "react";
import { requestSignIn, type FormState } from "@/app/vault/actions";
import { Field } from "@/components/Field";
import { ErrorState } from "@/components/ErrorState";

export function SignInForm({ callbackUrl }: { callbackUrl?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(requestSignIn, undefined);
  return (
    <form action={action} className="sos-card" style={{ maxWidth: "460px" }}>
      <input type="hidden" name="callbackUrl" value={callbackUrl ?? ""} />
      <Field
        id="si-email"
        className="sos-vault__field"
        hintClassName="sos-vault__hint"
        label="Email"
        hint="Used to sign you in and for receipts. Never shown to anyone; your handle is your name here."
      >
        <input name="email" type="email" autoComplete="email" required className="sos-field" />
      </Field>
      <button type="submit" className="sos-btn sos-btn--primary" disabled={pending}>
        {pending ? "Sending…" : "Email me a sign-in link"}
      </button>
      {state?.error && <ErrorState className="sos-vault__error">{state.error}</ErrorState>}
    </form>
  );
}
