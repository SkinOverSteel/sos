import { emptyInterval, freeUnits, type FreeUnit } from "@/lib/free-t-reference";

type Interval = typeof emptyInterval;

export function FreeTInterval({ interval, change }: { interval: Interval; change: (next: Interval) => void }) {
  const { unit, confirmed, low, high } = interval;
  return (
    <details className="ft-panel">
      <summary>Free T reference interval · optional</summary>
      <p className="sos-note">Use the interval for your age and sex only if the lab uses the same Vermeulen calculation. Leave blank for direct assays, equilibrium dialysis or an unknown method.</p>
      <div className="calculator-fields">
        {(["low", "high"] as const).map(key => (
          <label key={key} className="sos-label">
            {key === "low" ? "Lower limit" : "Upper limit"} ({unit})
            <input className="sos-field" type="number" inputMode="decimal" step="any" value={interval[key]}
              onChange={e => change({ ...interval, [key]: e.target.value })} />
          </label>
        ))}
        <label className="sos-label">Free T units
          <select className="sos-field" value={unit} onChange={e => change({ ...emptyInterval, unit: e.target.value as FreeUnit })}>
            {freeUnits.map(u => <option key={u}>{u}</option>)}
          </select>
        </label>
      </div>
      <p className="calculator-hint">Changing units clears both limits.</p>
      <label><input type="checkbox" checked={confirmed} onChange={e => change({ ...interval, confirmed: e.target.checked })} /> My interval is for Vermeulen calculated free T.</label>
      {(low || high || confirmed) && (
        <p role="status" className="calculator-hint">
          {!(Number(low) > 0 && Number(high) > Number(low)) ? "Enter two positive limits in ascending order."
            : confirmed ? "Comparison enabled." : "Confirm the method to enable comparison."}
        </p>
      )}
    </details>
  );
}
