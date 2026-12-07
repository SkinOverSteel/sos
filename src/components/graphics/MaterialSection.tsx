import { useId } from "react";

/** Oblique projection of one contour sampled across a ruled plane. */
export function MaterialSection() {
  const contour = useId();
  return (
    <svg className="material-section" viewBox="0 0 440 170" width="440" height="170" aria-hidden="true" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <path id={contour} d="M27 107C58 107 70 121 95 103S135 26 163 42s32 71 65 71h46" />
      </defs>
      <g stroke="var(--sos-line-control)">
        <path d="m27 123 247 6 136-51-247-6zM27 127l247 6 136-51M27 131l247 6 136-51" />
        {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${30+i*20} ${123+i*.5}l136-51`} />)}
      </g>
      <g stroke="var(--sos-text-md)">
        {Array.from({ length: 18 }, (_, i) => (
          <use key={i} href={`#${contour}`} transform={`translate(${i*8} ${-i*2.7+12})`} />
        ))}
      </g>
      <g stroke="var(--sos-line-control)">
        <path d="M12 20V8h12m392 0h12v12M12 143v12h12m392 0h12v-12M36 151h113" />
        {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${38+i*10} 151v-${i%5===0?7:3}`} />)}
      </g>
    </svg>
  );
}
