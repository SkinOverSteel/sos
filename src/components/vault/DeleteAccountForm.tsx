"use client";

import { useActionState } from "react";
import { deleteAccountAction, type FormState } from "@/app/vault/actions";
import { Field } from "@/components/Field";
import { ErrorState } from "@/components/ErrorState";

export function DeleteAccountForm({ handle }: { handle: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(deleteAccountAction, undefined);
  return (
    <form action={action}>
      <Field
        id="del-confirm"
        className="sos-vault__field"
        label={
          <>
            Type <strong>{handle}</strong> to confirm
          </>
        }
      >
        <input name="confirm" className="sos-field" autoComplete="off" spellCheck={false} required />
      </Field>
      <button type="submit" className="sos-btn sos-btn--danger" disabled={pending}>
        {pending ? "Deleting…" : "Delete my account and all records"}
      </button>
      {state?.error && <ErrorState className="sos-vault__error">{state.error}</ErrorState>}
    </form>
  );
}
