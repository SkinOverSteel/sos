/**
 * Fig: the artery size hypothesis, drawn to scale.
 *
 * Three arterial cross-sections at their published calibers (penile 1–2 mm,
 * coronary 3–4 mm, internal carotid 5–7 mm; Montorsi 2005) each carrying
 * the SAME thickness of plaque. The lumen left is what the drawing computes:
 * the small vessel is nearly shut while the large one is barely inconvenienced.
 * That is why erectile function reports vascular disease first.
 *
 * Geometry: 1 mm = 20 SVG units. Plaque thickness is illustrative (0.45 mm)
 * and stated as such in the caption; the diameters are the cited midpoints.
 */
const MM = 20;
const PLAQUE_MM = 0.45;

const VESSELS = [
  { name: "Penile artery", range: "1–2 mm", dMm: 1.5 },
  { name: "Coronary artery", range: "3–4 mm", dMm: 3.5 },
  { name: "Internal carotid", range: "5–7 mm", dMm: 6.0 },
] as const;

export function VesselCaliber() {
  return (
    <div className="clinical-plate">
      <strong>Same plaque, three arteries</strong>
      <p>Cross-sections to scale · 0.45 mm of plaque in each</p>
      <div className="vessel-grid">
        {VESSELS.map(({ name, range, dMm }) => {
          const radius = dMm * MM / 2;
          const lumen = radius - PLAQUE_MM * MM;
          const remaining = Math.round(100 * (lumen / radius) ** 2);
          return (
            <div className="vessel-sample" key={name}>
              <svg viewBox="0 0 140 140" width="140" height="140" aria-hidden="true">
                <circle cx="70" cy="70" r={radius + 2} className="f-e0 s-lo" />
                <circle cx="70" cy="70" r={radius} className="f-line" />
                <circle cx="70" cy="70" r={lumen} className="f-glow s-cu" strokeWidth="1.5" />
              </svg>
              <div><strong>{name}</strong><span>{range} across</span><b>{remaining}% lumen left</b></div>
            </div>
          );
        })}
      </div>
      <p>Outer ring · plaque &emsp; Inner circle · lumen (blood)</p>
    </div>
  );
}
