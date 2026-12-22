import { Readout } from "../Surfaces";

export function MetroScore({ national }: { national: number }) {
  return <Readout className="metro-score">{`MII ${national * 10}`}</Readout>;
}

export function MetroDot() {
  return <span className="metro-dot" aria-hidden="true">·</span>;
}

export function MetroScale() {
  return <p className="sos-note">Metabolic Infrastructure Index measures service density, 0–1000. The map shades 0–100.</p>;
}
