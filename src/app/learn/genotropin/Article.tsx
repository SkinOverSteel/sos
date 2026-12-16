import { EvidenceBadge } from "@/components/EvidenceBadge";
import { Prose } from "@/components/Prose";

export const reviewed = "2026-12-16";
export const title = "The growth hormone pitch leaves out the strength test";
export const sources = [
  { name: "Mayo Clinic · Human growth hormone and aging", url: "https://www.mayoclinic.org/healthy-lifestyle/healthy-aging/in-depth/growth-hormone/art-20045735" },
];

export function Reputation() {
  return (
    <>
      <Prose>Mayo Clinic describes the appeal of using growth hormone against aging. Some healthy older adults gain muscle mass. The catch is that the extra mass hasn’t reliably translated into strength. [2]</Prose>
      <Prose>If the promise was a heavier deadlift or getting up the stairs without help, a better-looking scan only answers part of the question.</Prose>
    </>
  );
}

export function Label() {
  return (
    <>
      <Prose>“replacement of endogenous growth hormone in adults with growth hormone deficiency” [1, Indications and Usage]</Prose>
      <Prose size="base">Pediatric indications include growth failure related to deficiency, Prader-Willi syndrome, small size for gestational age, Turner syndrome and idiopathic short stature, subject to label criteria. [1, §1]</Prose>
      <Prose size="base"><strong>Frequency.</strong> The weekly schedule is divided across six or seven injections. [1]</Prose>
      <EvidenceBadge grade="high-risk" />
      <Prose size="base"><strong>Safety.</strong> No boxed warning. Somatropin can reduce insulin sensitivity and reveal diabetes. Fluid retention, joint symptoms and active cancer restrictions also matter. [1]</Prose>
      <Prose size="base"><strong>Access.</strong> US prescription only, unscheduled. Confirming adult deficiency usually requires a stimulation test, with specific exceptions. The label lists no REMS program. [1]</Prose>
    </>
  );
}

export function Verdict() {
  return (
    <>
      <Prose>The adult indication includes deficiency that began in childhood or later. A documented pituitary problem puts a very different question on the table from “Can I look like I did at 25?” [1]</Prose>
      <Prose>In a healthy older lifter, the strength benefit remains uncertain. And a smaller waist on its own can’t establish that glucose control improved. The label specifically calls for glucose monitoring. [1, 2]</Prose>
    </>
  );
}
