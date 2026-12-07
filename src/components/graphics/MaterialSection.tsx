/** Brand illustration: a folded organic surface over a ruled, machined section. */
export function MaterialSection() {
  return (
    <svg className="material-section" viewBox="0 -12 420 152" aria-hidden="true" fill="none">
      <g stroke="var(--sos-line-control)" strokeWidth=".85">
        <path d="m28 88 199 32 166-51M28 93l199 32 166-51M28 98l199 32 166-51" />
        {Array.from({ length: 17 }, (_, i) => (
          <path key={i} d={`M${28 + i * 10.4} ${88 - i * 3.2}l199 32`} />
        ))}
      </g>
      <g stroke="var(--sos-skin, var(--sos-copper))" strokeWidth="1.2">
        {Array.from({ length: 17 }, (_, i) => (
          <path key={i} transform={`translate(${i * 10.4} ${-i * 3.2})`}
            d="M28 86c35 6 42-47 83-39s57 79 116 70" />
        ))}
      </g>
      <path d="M4 20V7h14m384 0h14v13M4 120v13h14m384 0h14v-13" stroke="var(--sos-line-control)" />
    </svg>
  );
}
