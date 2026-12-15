/**
 * Deliberately broken fixture for sos ESLint guardrails.
 * Expected: one error from each of
 *   sos/no-spacing-inline-style
 *   sos/no-raw-img
 *   sos/require-field-for-input
 */
export function BrokenFixture() {
  return (
    <div style={{ fontSize: "18px", margin: "16px", padding: "8px" }}>
      <img src="/x.png" alt="" />
      <input className="sos-field" />
    </div>
  );
}
