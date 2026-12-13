"use client";

import { useActionState } from "react";
import { chooseHandle, type FormState } from "@/app/vault/actions";

export function HandleForm({ suggestion, next }: { suggestion: string; next?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(chooseHandle, undefined);
  return (
    <form action={action} className="sos-card" style={{ maxWidth: "460px" }}>
      <input type="hidden" name="next" value={next ?? ""} />
      <div className="sos-vault__field">
        <label className="sos-label" htmlFor="h-handle">Handle</label>
        <input
          id="h-handle"
          name="handle"
          className="sos-field"
          defaultValue={suggestion}
          required
          minLength={3}
          maxLength={24}
          pattern="[A-Za-z0-9][A-Za-z0-9_\-]{2,23}"
          autoComplete="off"
          spellCheck={false}
          aria-describedby="h-hint"
        />
        <p id="h-hint" className="sos-note sos-vault__hint">
          3–24 characters: letters, numbers, hyphen, underscore. Not your real
          name, not your email. It can&apos;t be changed later.
        </p>
      </div>
      <button type="submit" className="sos-btn sos-btn--primary" disabled={pending}>
        {pending ? "Saving…" : "Use this handle"}
      </button>
      {state?.error && <p className="sos-vault__error" role="alert">{state.error}</p>}
    </form>
  );
}
