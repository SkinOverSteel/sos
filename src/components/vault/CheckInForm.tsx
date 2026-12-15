"use client";

import { useActionState, useState } from "react";
import type { FormState } from "@/app/vault/actions";
import { CONFIDENCE_ANCHORS, FIRMNESS_ANCHORS } from "@/lib/log";
import { ErrorState } from "@/components/ErrorState";

function Scale({ name, label, anchors }: { name: string; label: string; anchors: string[] }) {
  const [value, setValue] = useState(0);
  return (
    <div className="sos-vault__field">
      <span className="sos-label">{label}</span>
      <input type="hidden" name={name} value={value || ""} />
      <div className="sos-seg" role="group" aria-label={label}>
        {anchors.map((a, i) => (
          <button key={a} type="button" aria-pressed={value === i + 1} title={a} onClick={() => setValue(i + 1)}>
            {i + 1}
          </button>
        ))}
      </div>
      <p className="sos-note sos-vault__hint">{value ? `${value} · ${anchors[value - 1]}` : "1 to 5, the SHIM's own anchors."}</p>
    </div>
  );
}

export function CheckInForm({
  action: serverAction,
  today,
}: {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  today: string;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(serverAction, undefined);
  // Remount the form (clearing it) after each successful save.
  const [round, setRound] = useState(0);
  const [seen, setSeen] = useState<FormState>(undefined);
  if (state !== seen) {
    setSeen(state);
    if (state?.ok) setRound((r) => r + 1);
  }
  return (
    <form action={action} key={round}>
      <div className="sos-vault__fields">
        <div className="sos-vault__field">
          <label className="sos-label" htmlFor="ci-date">Date</label>
          <input id="ci-date" name="date" type="date" defaultValue={today} className="sos-field" />
        </div>
      </div>
      <div className="sos-vault__fields">
        <Scale name="firmness" label="Hard enough for penetration" anchors={FIRMNESS_ANCHORS} />
        <Scale name="confidence" label="Confidence" anchors={CONFIDENCE_ANCHORS} />
      </div>
      <div className="sos-vault__field">
        <label className="sos-label" htmlFor="ci-side">Side effects or warning signs</label>
        <textarea id="ci-side" name="sideEffects" rows={2} maxLength={1000} className="sos-field" />
      </div>
      <div className="sos-vault__field">
        <label className="sos-label" htmlFor="ci-notes">Notes</label>
        <textarea id="ci-notes" name="notes" rows={2} maxLength={4000} className="sos-field" />
      </div>
      <button type="submit" className="sos-btn sos-btn--primary" disabled={pending}>
        {pending ? "Saving…" : "Add check-in"}
      </button>
      {state?.error && <ErrorState className="sos-vault__error">{state.error}</ErrorState>}
      {state?.ok && <p className="sos-vault__ok" role="status">Check-in saved.</p>}
    </form>
  );
}
