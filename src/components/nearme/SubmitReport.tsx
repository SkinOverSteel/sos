"use client";

import { Field } from "@/components/Field";
import { useEffect, useId, useRef, useState } from "react";
import { ErrorState } from "@/components/ErrorState";
import type { Poi } from "@/lib/nearme";

/**
 * Member report: a price paid, a correction, a closure, or a clinic we are
 * missing. Everything lands in a moderation queue (status "pending") and
 * reaches the site only after a person approves it and the dataset is
 * rebuilt. The form sends an account id and the fields below; no IP, no
 * email, no free-form location. Until accounts ship, the id is a random
 * browser-local token, so a report can be withdrawn but never traced.
 */

type Listing = Pick<Poi, "id" | "k" | "n" | "c" | "z">;
type Start = "price" | "correction";
type Props = { poi?: Listing | null; kind?: Poi["k"]; onClose?: () => void; initialType?: Start };

export function ListingReport({poi, showPrice = false}: {poi: Listing; showPrice?: boolean}) {
  const [mode, setMode] = useState<Start | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  function close() {
    setMode(null);
    trigger.current?.focus();
  }
  return <>
    <div className="listing-actions">
      {showPrice && <button type="button" aria-haspopup="dialog" onClick={e => {
        trigger.current = e.currentTarget;
        setMode("price");
      }}>Report a price</button>}
      <button type="button" aria-haspopup="dialog" onClick={e => {
        trigger.current = e.currentTarget;
        setMode("correction");
      }}>Correct listing</button>
    </div>
    {mode && <SubmitReport key={mode} poi={poi} initialType={mode} onClose={close} />}
  </>;
}

function accountId(): string {
  try {
    const k = "sos.nearme.account";
    let v = localStorage.getItem(k);
    if (!v) {
      v = crypto.randomUUID();
      localStorage.setItem(k, v);
    }
    return v;
  } catch {
    return "anon";
  }
}

export function SubmitReport({ poi, kind, onClose, initialType }: Props) {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => { panel.current?.focus(); }, []);
  const [type, setType] = useState<"price" | "new" | "closed" | "correction">(initialType ?? (poi ? "price" : "new"));
  const [price, setPrice] = useState("");
  const [includes, setIncludes] = useState("");
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [zip, setZip] = useState("");
  const [note, setNote] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    try {
      const r = await fetch("/api/near-me/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountId: accountId(),
          kind: poi?.k ?? kind ?? "trt",
          poiId: poi?.id ?? null,
          businessName: poi ? undefined : name,
          city: poi ? poi.c : city,
          zip: poi ? poi.z : zip,
          reportType: type,
          monthlyUsd: type === "price" ? Number(price) : null,
          includes: type === "price" ? includes : undefined,
          note,
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.status === 202 && j.status === "pending") {
        setState("done");
        setMsg("Received. A moderator reviews every report before it is published.");
      } else {
        setState("error");
        setMsg(j.error ?? "Couldn’t send that.");
      }
    } catch {
      setState("error");
      setMsg("Couldn’t reach the server.");
    }
  }

  return (
    <div
      role="dialog"
      ref={panel}
      tabIndex={-1}
      onKeyDown={e => { if (e.key === "Escape") onClose?.(); }}
      aria-labelledby={id + "-report-title"}
      className="sos-card sos-card--deep listing-report"
      style={{ marginTop: 8, borderLeft: "3px solid var(--sos-copper)" }}
    >
      <div className="listing-report-title">
        <p id={id + "-report-title"} className="sos-kicker" style={{ marginBottom: 12 }}>
          Member report{poi ? ` · ${poi.n.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase())}` : ""}
        </p>
        {onClose && (
          <button type="button" onClick={onClose} className="sos-btn sos-btn--ghost" style={{ padding: "6px 10px", fontSize: 11, cursor: "pointer" }}>
            Close
          </button>
        )}
      </div>

      {state === "done" ? (
        <p className="sos-note" role="status">{msg}</p>
      ) : (
        <form onSubmit={submit} style={{ display: "grid", gap: 14 }}>
          <div className="sos-seg" role="group" aria-label="Report type">
            {(poi ? (["price", "correction", "closed"] as const) : (["new", "price"] as const)).map((t) => (
              <button key={t} type="button" aria-pressed={type === t} disabled={state === "sending"} onClick={() => { setType(t); setState("idle"); }}>
                {{ price: "Price paid", new: "Missing clinic", closed: "Closed", correction: "Correction" }[t]}
              </button>
            ))}
          </div>

          {!poi && (
            <div style={{ display: "grid", gap: 10, gridTemplateColumns: "2fr 1fr 1fr" }}>
              <div>
                <label className="sos-label" htmlFor={id + "-name"}>Business name</label>
                <input id={id + "-name"} className="sos-field" required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <label className="sos-label" htmlFor={id + "-city"}>City</label>
                <input id={id + "-city"} className="sos-field" required maxLength={60} value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
              <div>
                <label className="sos-label" htmlFor={id + "-zip2"}>ZIP code</label>
                <input id={id + "-zip2"} className="sos-field" required pattern="[0-9]{5}" maxLength={5} inputMode="numeric" value={zip} onChange={(e) => setZip(e.target.value.replace(/\D/g, ""))} />
              </div>
            </div>
          )}

          {type === "price" && (
            <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 160px), 1fr))" }}>
              <div>
                <label className="sos-label" htmlFor={id + "-price"}>Monthly, USD</label>
                <input id={id + "-price"} className="sos-field" required type="number" min={0} max={9999} step={1} inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} />
              </div>
              <div>
                <label className="sos-label" htmlFor={id + "-inc"}>What it covered</label>
                <input id={id + "-inc"} className="sos-field" maxLength={120} placeholder="visits + meds, labs extra" value={includes} onChange={(e) => setIncludes(e.target.value)} />
              </div>
            </div>
          )}

          <Field id={id + "-note"} label={type === "correction" ? "What needs correcting?" : "Note (optional, no names)"} style={{ marginBottom: 0 }}>
            <textarea required={type === "correction"} className="sos-field" rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>

          <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            <button type="submit" className="sos-btn sos-btn--primary" disabled={state === "sending" || (type === "correction" && !note.trim())} style={{ border: 0, cursor: "pointer" }}>
              {state === "sending" ? "Sending" : "Send to moderation"}
            </button>
            <span className="sos-note">Your report and a browser-generated identifier go to our moderation queue. Approved information may be published. Leave out personal details and medical history.</span>
          </div>
          {state === "error" && (
            <ErrorState tone="signal" className="sos-note">
              {msg}
            </ErrorState>
          )}
        </form>
      )}
    </div>
  );
}
