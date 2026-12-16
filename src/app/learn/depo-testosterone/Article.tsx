import { EvidenceBadge } from "@/components/EvidenceBadge";
import { Prose } from "@/components/Prose";

export const reviewed = "2026-12-16";
export const title = "Testosterone replacement and the number on your gym app";
export const sources = [
  { name: "Endocrine Society · Testosterone Therapy in Men With Hypogonadism", url: "https://www.endocrine.org/clinical-practice-guidelines/testosterone-therapy" },
];

export function Reputation() {
  return (
    <>
      <Prose>The Endocrine Society draws a line at symptoms plus consistently low levels. The product label also addresses use alongside other anabolic steroids and the harms reported with abuse. [1] [2]</Prose>
      <Prose>You can have a real change in desire, energy or strength and still need to find out what’s driving it. A bad month under the bar is a lousy diagnostic test.</Prose>
    </>
  );
}

export function Label() {
  return (
    <>
      <Prose>“DEPO-Testosterone Injection is indicated for replacement therapy in the male in conditions associated with symptoms of deficiency or absence of endogenous testosterone.” [1, Indications and Usage]</Prose>
      <Prose size="base">The label specifies primary or hypogonadotropic hypogonadism. [1]</Prose>
      <Prose size="base"><strong>Frequency.</strong> The labeled interval for this particular injection is every two to four weeks. [1]</Prose>
      <EvidenceBadge grade="high-risk" />
      <Prose size="base"><strong>Safety.</strong> No boxed warning. Blood pressure can rise. Sperm production can fall. Monitoring includes blood counts. [1]</Prose>
      <Prose size="base"><strong>Access.</strong> Schedule III. Confirmation requires low morning results on at least two separate days. The label lists no REMS program. [1]</Prose>
    </>
  );
}

export function Verdict() {
  return (
    <>
      <Prose>For someone with confirmed deficiency, replacing a missing hormone can address symptoms. For a lifter planning a family, there’s a real tradeoff. Testosterone in the bloodstream can go up while sperm production falls. [1, 2]</Prose>
      <Prose>The label leaves age-related treatment unsettled. It supplies no target for physique, a cut or an offseason. If the sales pitch starts with a target number, look for the part where somebody established the cause. [1, 2]</Prose>
    </>
  );
}
