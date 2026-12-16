import { EvidenceBadge } from "@/components/EvidenceBadge";
import { Prose } from "@/components/Prose";

export const reviewed = "2026-12-16";
export const title = "Cialis, the weekend and the weight room";
export const sources = [
  { name: "International Journal of Environmental Research and Public Health · Tadalafil and exercise markers in healthy men", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8508218/" },
];

export function Reputation() {
  return (
    <>
      <Prose>There’s a real sports research paper behind some of the gym talk. Researchers looked at biochemical markers in healthy men. They didn’t follow a bodybuilding season to see who gained more muscle. [2]</Prose>
      <Prose>The mirror after a workout, the tape measure six months later and the ability to maintain an erection are different ways of keeping score.</Prose>
    </>
  );
}

export function Label() {
  return (
    <>
      <Prose>“CIALIS® is indicated for the treatment of erectile dysfunction (ED).” [1, Indications and Usage]</Prose>
      <Prose size="base">The same label covers signs and symptoms of benign prostatic hyperplasia, alone or together with ED. [1, §1]</Prose>
      <Prose size="base"><strong>Frequency.</strong> For ED, as needed at most once daily or once daily on a regular schedule. The prostate indications use daily treatment. [1]</Prose>
      <EvidenceBadge grade="high-risk" />
      <Prose size="base"><strong>Safety.</strong> No boxed warning. Nitrates and recreational nitrite poppers are dangerous with tadalafil. Blood pressure can drop abruptly. An erection lasting four hours needs emergency care. [1]</Prose>
      <Prose size="base"><strong>Access.</strong> US prescription only, unscheduled. Heart symptoms and current medications can rule out use. The label lists no REMS program. [1]</Prose>
    </>
  );
}

export function Verdict() {
  return (
    <>
      <Prose>There’s a reason people call it the weekend pill. Trials reported improved erectile function up to 36 hours after a dose. That’s a window for response to sexual stimulation. A continuous erection is an emergency at four hours. [1, §§2, 5, 14]</Prose>
      <Prose>The gym claim still has to earn its own evidence. A change in a blood marker can’t tell you whether tadalafil adds strength or muscle over months of training. [2]</Prose>
    </>
  );
}
