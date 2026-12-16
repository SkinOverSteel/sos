import { EvidenceBadge } from "@/components/EvidenceBadge";
import { Prose } from "@/components/Prose";

export const reviewed = "2026-12-16";
export const title = "PT-141, desire and who actually took part in the trials";
export const sources = [
  { name: "Novel Emerging Therapies for Erectile Dysfunction · Early PT-141 studies", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7752520/" },
];

export function Reputation() {
  return (
    <>
      <Prose>Early studies really did test a nasal formulation of PT-141 in men and measure erectile response. [2]</Prose>
      <Prose>How rigid an erection gets in a lab and how distressing a loss of desire feels to someone over months are two different outcomes. The formulation changed too. [1, 2]</Prose>
    </>
  );
}

export function Label() {
  return (
    <>
      <Prose>“VYLEESI is indicated for the treatment of premenopausal women with acquired, generalized hypoactive sexual desire disorder (HSDD)” [1, Indications and Usage]</Prose>
      <Prose size="base">Desire must have changed, with marked distress or interpersonal difficulty, across situations. Other medical or psychiatric conditions, relationship problems and drug effects must be excluded as causes. [1, §1]</Prose>
      <Prose size="base"><strong>Frequency.</strong> As needed. Label limits include one dose per 24 hours. More than eight per month is discouraged. [1]</Prose>
      <EvidenceBadge grade="high-risk" />
      <Prose size="base"><strong>Safety.</strong> No boxed warning. Contraindicated with uncontrolled hypertension or known cardiovascular disease. The label warns against combining it with oral naltrexone for addiction because it can reduce naltrexone exposure. [1]</Prose>
      <Prose size="base"><strong>Access.</strong> US prescription only, unscheduled. The indication excludes men and postmenopausal women. The label lists no REMS program. [1]</Prose>
    </>
  );
}

export function Verdict() {
  return (
    <>
      <Prose>In the pivotal studies, women reported improved desire and less related distress versus placebo. The groups didn’t differ significantly in the change in number of satisfying sexual events. Both facts belong in the conversation. [1, §14]</Prose>
      <Prose>For a man considering something marketed as PT-141, the early nasal research can’t establish what the approved injection would do for him. And nobody’s questionnaire score establishes a partner’s consent. [1, 2]</Prose>
    </>
  );
}
