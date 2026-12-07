/** Qualitative compartments. Row length does not encode concentration. */
export function BindingDiagram() {
  return (
    <svg className="binding-diagram" viewBox="0 0 330 100" role="img" aria-label="Total testosterone includes SHBG-bound, albumin-bound and free testosterone. The albumin-bound and free fractions are bioavailable.">
      <title>Testosterone binding fractions</title>
      <g fill="none" stroke="currentColor">
        <path d="M59 50h12m0-30v60m0-60h12m-12 30h12m-12 30h12M202 50h9v30h-9m9-15h12" />
      </g>
      <g fill="currentColor" fontSize="13" fontFamily="var(--sos-mono)">
        <text x="0" y="55">Total T</text>
        <text x="91" y="25">SHBG-bound</text>
        <text x="91" y="55">Albumin-bound</text>
        <text x="91" y="85">Free</text>
        <text x="229" y="70">Bioavailable</text>
      </g>
    </svg>
  );
}
