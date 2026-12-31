/** Keep location and provider queries out of the destination and its referrer.
 * A separate tab preserves any unsaved quote amounts or directory selections. */
export function VisitPrepLinks() {
  return (
    <aside className="care-visit no-print" aria-label="Prepare for a visit">
      <h2 className="sos-h2">Prepare for a visit</h2>
      <p>Write down what changed and what you want to ask on the{" "}
        <a href="/tools/appointment-sheet" target="_blank" rel="noopener noreferrer">Appointment sheet</a>.
        {" "}Review and print saved questions and results in your{" "}
        <a href="/prep-packet" target="_blank" rel="noopener noreferrer">Clinician Prep Packet</a>.
      </p>
      <p className="sos-note">Both open in a new tab. Your search, provider choices and quotes stay here.</p>
    </aside>
  );
}
