/** Decorative signal plate. Cubic contours keep the mesh small and static. */
export function MaterialSection() {
  return (
    <svg className="material-section" viewBox="0 0 640 460" aria-hidden="true" fill="none">
      <defs>
        <pattern id="scope-grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M32 0H0V32" stroke="#63d9ff" opacity=".19" />
        </pattern>
        <pattern id="scope-cross" width="128" height="128" patternUnits="userSpaceOnUse">
          <path d="M59 64h10m-5-5v10" stroke="#7ac9ed" opacity=".55" />
        </pattern>
        <linearGradient id="trace">
          <stop stopColor="#008cff" stopOpacity="0"/>
          <stop offset=".22" stopColor="#1ba8ff"/>
          <stop offset=".54" stopColor="#62faff"/>
          <stop offset=".8" stopColor="#0bcced"/>
          <stop offset="1" stopColor="#0bc9ff" stopOpacity="0"/>
        </linearGradient>
        <filter id="bloom" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6"/>
        </filter>
        <path id="pulse" d="M0 232H117l6-4 5 7 6-3h45q8 0 15-10t17 0q7 10 15 10h34l12 23 18-62 13 41 19-154 18 239 19-105 10 18h30q8 0 17-17t21 1q9 16 20 16h53l7-6 6 10 6-4h111"/>
      </defs>
      <rect width="640" height="460" fill="url(#scope-grid)"/>
      <rect width="640" height="460" fill="url(#scope-cross)"/>
      <g stroke="url(#trace)" strokeWidth=".85">
        {Array.from({ length: 68 }, (_, i) => {
          const t = i / 67;
          const y = Math.round(250 + 75 * Math.sin(t * Math.PI));
          return (
            <path key={i} opacity={0.3 + t * .52}
              strokeDasharray={i % 4 ? "1 3" : undefined}
              d={`M0 ${200+i} C130 ${330-i*4} 170 ${65+i*6} 280 ${y} S430 ${45+3*i} 530 ${170+i*2} S620 ${290-i} 660 220`}/>
          );
        })}
      </g>
      <g stroke="url(#trace)">
        <use href="#pulse" filter="url(#bloom)" strokeWidth="7"/>
        <use href="#pulse" strokeWidth="2.5" strokeLinejoin="round"/>
      </g>
      <path stroke="#81f7ff" opacity=".48" strokeDasharray="3 5" d="M322 80V32m18 287v65M64 64h144m208 320h160"/>
      {[ [322,80], [340,319], [195,221], [425,207] ].map(([cx,cy]) =>
        <g key={cx}>
          <circle cx={cx} cy={cy} r="11" stroke="#6effff" opacity=".55"/>
          <circle cx={cx} cy={cy} r="4" fill="#cfffff"/>
        </g>
      )}
      <path d="M64 380v8m512-328v8" stroke="#48ddff"/>
      <path d="M64 384h110M466 64h110" stroke="#64dfed" strokeWidth="7" strokeDasharray="1 6"/>
    </svg>
  );
}
