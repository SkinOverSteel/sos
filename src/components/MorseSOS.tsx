import { morseUnits } from "@/assets/brand/signals";
import type { CSSProperties } from "react";

type MorseSOSProps = {
  className?: string;
  style?: CSSProperties;
};

/** Decorative SOS divider. */
export function MorseSOS({ className, style }: MorseSOSProps) {
  return (
    <div className={className ? `sos-morse ${className}` : "sos-morse"} style={style} aria-hidden="true">
      {morseUnits.map((unit, i) => (
        <i key={i} className={unit === 1 ? "dot" : "dash"} />
      ))}
    </div>
  );
}
