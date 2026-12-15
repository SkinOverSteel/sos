"use client";

import { useActionState } from "react";
import { deleteAccountAction, type FormState } from "@/app/vault/actions";
import { ErrorState } from "@/components/ErrorState";

export function DeleteAccountForm({ handle }: { handle: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(deleteAccountAction, undefined);
  return (
    <form action={action}>
      <div className="sos-vault__field">
        <label className="sos-label" htmlFor="del-confirm">
          Type <strong>{handle}</strong> to confirm
        </label>
        <input id="del-confirm" name="confirm" className="sos-field" autoComplete="off" spellCheck={false} required />
      </div>
      <button type="submit" className="sos-btn sos-btn--danger" disabled={pending}>
        {pending ? "Deleting…" : "Delete my account and all records"}
      </button>
      {state?.error && <ErrorState className="sos-vault__error">{state.error}</ErrorState>}
    </form>
  );
}
