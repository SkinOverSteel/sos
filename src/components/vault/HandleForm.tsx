"use client";

import { useActionState } from "react";
import { changeHandle, chooseHandle, type FormState } from "@/app/vault/actions";
import { ErrorState } from "@/components/ErrorState";

/**
 * Handle picker. "choose" is the first-sign-in step (/vault/welcome);
 * "change" is the account page. Same rules either way (lib/vault/handle.ts).
 */
export function HandleForm({
  suggestion,
  next,
  mode = "choose",
}: {
  suggestion: string;
  next?: string;
  mode?: "choose" | "change";
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    mode === "change" ? changeHandle : chooseHandle,
    undefined,
  );
  const id = mode === "change" ? "h-handle-change" : "h-handle";
  return (
    <form action={action} className={mode === "change" ? undefined : "sos-card"} style={{ maxWidth: "460px" }}>
      {mode === "choose" && <input type="hidden" name="next" value={next ?? ""} />}
      <div className="sos-vault__field">
        <label className="sos-label" htmlFor={id}>{mode === "change" ? "New handle" : "Handle"}</label>
        <input
          id={id}
          name="handle"
          className="sos-field"
          defaultValue={suggestion}
          required
          minLength={3}
          maxLength={24}
          pattern="[A-Za-z0-9][A-Za-z0-9_\-]{2,23}"
          autoComplete="off"
          spellCheck={false}
          aria-describedby={`${id}-hint`}
        />
        <p id={`${id}-hint`} className="sos-note sos-vault__hint">
          3–24 characters: letters, numbers, hyphen, underscore. Not your real
          name, not your email. You can change it later from your account.
        </p>
      </div>
      <button type="submit" className="sos-btn sos-btn--primary" disabled={pending}>
        {pending ? "Saving…" : mode === "change" ? "Change handle" : "Use this handle"}
      </button>
      {state?.error && <ErrorState className="sos-vault__error">{state.error}</ErrorState>}
      {state?.ok && mode === "change" && <p className="sos-vault__ok" role="status">Handle updated.</p>}
    </form>
  );
}
