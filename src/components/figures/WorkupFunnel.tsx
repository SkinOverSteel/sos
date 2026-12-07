/**
 * Fig: how deep the ED workup goes, and what sends a man deeper.
 *
 * Four tiers, narrowing. The widths are illustrative (most men are fully
 * worked up at the first tier; a minority ever reach imaging; very few reach
 * the contrast study), and the caption says so. The indications shown are
 * the AUA guideline's criteria for specialized testing, which the article
 * gives in prose: younger men, lifelong or trauma-related ED, curvature, a
 * failed first-line trial, and surgery genuinely on the table.
 */
type Tier = {
  title: string;
  detail: string;
  w: number;
  indication: string;
};

const TIERS: Tier[] = [
  { title: "Story · exam · labs", detail: "the whole workup, for most men", w: 1.0, indication: "Most men stop here" },
  {
    title: "First-line treatment",
    detail: "PDE5 inhibitor · fix what the labs found",
    w: 0.82,
    indication: "Once the cause is named",
  },
  {
    title: "Specialized testing",
    detail: "NPT · Doppler · injection test",
    w: 0.68,
    indication: "Younger age, lifelong ED, pelvic trauma, curvature, or a failed first-line treatment",
  },
  {
    title: "Contrast study",
    detail: "cavernosography",
    w: 0.34,
    indication: "Only when surgery is on the table",
  },
];

export function WorkupFunnel() {
  return (
    <div className="clinical-plate">
      <strong>How deep the workup goes</strong>
      <p>Widths illustrative · most men are done at the first tier</p>
      <ol className="workup-tiers">
        {TIERS.map((tier) => (
          <li key={tier.title}>
            <div><strong>{tier.title}</strong><span>{tier.detail}</span>
              <i aria-hidden="true" style={{ width: tier.w * 100 + "%" }} />
            </div>
            <span>{tier.indication}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
