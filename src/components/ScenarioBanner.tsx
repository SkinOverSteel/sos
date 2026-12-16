"use client";

import { useState, useSyncExternalStore } from "react";
import {
  scenarioFromSearch,
  stripScenarioParam,
  type ScenarioKind,
  type ScenarioPreset,
} from "@/lib/scenarios";

const noopSubscribe = () => () => {};
const readSearch = () => window.location.search;
const emptySearch = () => "";

/**
 * Reads `?scenario=<id>` on the client only (the tool pages are statically
 * generated, so reading `window` during the first render would mismatch hydration),
 * and hands the preset to `apply`. Returns the active preset and a `reset`
 * that blanks the inputs and drops the param from the address bar.
 */
export function useScenarioPreset<K extends ScenarioKind>(
  kind: K,
  apply: (preset: Extract<ScenarioPreset, { kind: K }>) => void
) {
  // The URL's search string, as an external store: "" on the server and during
  // hydration, the real value after. No subscription needed; it only changes
  // through dismiss(), which updates local state itself.
  const search = useSyncExternalStore(noopSubscribe, readSearch, emptySearch);
  const fromUrl = scenarioFromSearch(search, kind);
  const [appliedId, setAppliedId] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);

  // Adjust state while rendering when the preset first becomes visible
  // (https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes).
  if (fromUrl && !dismissed && appliedId !== fromUrl.id) {
    setAppliedId(fromUrl.id);
    apply(fromUrl);
  }
  const active = fromUrl && !dismissed ? fromUrl : null;

  function dismiss() {
    setDismissed(true);
    try {
      window.history.replaceState(window.history.state, "", stripScenarioParam(window.location.href));
    } catch {
      // History API unavailable: the inputs are still reset.
    }
  }

  return { active, dismiss };
}

type Props = {
  preset: ScenarioPreset | null;
  onReset: () => void;
};

/** Visible label that the numbers on screen are an example, not the member's. */
export function ScenarioBanner({ preset, onReset }: Props) {
  if (!preset) return null;
  return (
    <div className="sos-scenario" role="status">
      <div>
        <p className="sos-scenario__kicker">Example scenario · hypothetical numbers</p>
        <p className="sos-scenario__label">{preset.label}</p>
        <p className="sos-scenario__teaches">{preset.teaches}</p>
      </div>
      <button type="button" className="sos-btn sos-btn--ghost" onClick={onReset}>
        {preset.kind === "cost" ? "Clear example · use defaults" : "Clear example · start blank"}
      </button>
    </div>
  );
}
