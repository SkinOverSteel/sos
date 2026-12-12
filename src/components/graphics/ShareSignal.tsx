import { shareInk } from "@/assets/brand/share-palette";
import { morseUnits } from "@/assets/brand/signals";

/** Literal SVG attributes also render in Next ImageResponse (no external CSS). */
export function ShareSignal() {
  return (
    <svg width="246" height="32" viewBox="0 0 246 32" aria-hidden="true">
      {morseUnits.map((unit, i) => {
        const offset = morseUnits.slice(0, i).reduce<number>((x, w) => x + w * 9 + 9, 0);
        const groupGap = Math.floor(i / 3) * 12;
        return <rect key={i} x={offset + groupGap} y="11" width={unit * 9} height="9" rx="4.5" fill={shareInk.signal} />;
      })}
    </svg>
  );
}
