/** Decorative copper contours, independent of the cyan clinical charts. */
export function MaterialSection() {
  return (
    <svg className="material-section" viewBox="0 0 620 530" preserveAspectRatio="none"
      aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.15">
      {Array.from({ length: 85 }, (_, i) => {
        const t = i / 84;
        // Sweep the crest left and lower it as the near edge fans out.
        const crest = Math.round(360 - 170 * t);
        const height = Math.round(8 + 280 * t);
        const trough = Math.round(372 - 85 * t);
        const bend = Math.round(142 - 65 * t);
        return (
          <path key={i} opacity={0.97 - t * 0.74}
            d={`M0 319 C36 319 ${bend - 42} ${trough} ${bend} ${trough}
              C${bend + 70} ${trough} ${crest - 73} ${height} ${crest} ${height}
              S${490 - i} ${225 + i * 3} 620 ${310 + i * 2}`} />
        );
      })}
    </svg>
  );
}
