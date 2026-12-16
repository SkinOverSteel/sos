import { EvidenceBadge } from "@/components/EvidenceBadge";
import { Prose } from "@/components/Prose";

export const reviewed = "2026-12-16";
export const title = "Marinol and the limits of “prescription weed”";
export const sources = [
  { name: "NIH National Center for Complementary and Integrative Health · Cannabis, marijuana and cannabinoids", url: "https://www.nccih.nih.gov/health/cannabis-marijuana-and-cannabinoids-what-you-need-to-know" },
];

export function Reputation() {
  return (
    <>
      <Prose>The nickname gets one detail right. Dronabinol is synthetic THC. The NIH separates the evidence for prescription cannabinoids from claims made for cannabis products as a group. [2]</Prose>
      <Prose>There’s a big distance between struggling to eat during an illness and staring down a cold sixth meal because an app says you owe it another 700 calories.</Prose>
    </>
  );
}

export function Label() {
  return (
    <>
      <Prose>“nausea and vomiting associated with cancer chemotherapy in patients who have failed to respond adequately to conventional antiemetic treatments.” [1, Indications and Usage]</Prose>
      <Prose size="base">For appetite, the other indication, the label specifies “anorexia associated with weight loss in patients with Acquired Immune Deficiency Syndrome (AIDS).” [1]</Prose>
      <Prose size="base"><strong>Frequency.</strong> The adult appetite schedule starts twice daily. The chemotherapy schedule covers four to six doses on a treatment day. [1]</Prose>
      <EvidenceBadge grade="high-risk" />
      <Prose size="base"><strong>Safety.</strong> No boxed warning. Thinking and coordination can change. Blood pressure can rise or fall. Alcohol can worsen impairment. [1]</Prose>
      <Prose size="base"><strong>Access.</strong> Schedule III. For chemotherapy, inadequate response to conventional nausea medicines is part of eligibility. The label lists no REMS program. [1]</Prose>
    </>
  );
}

export function Verdict() {
  return (
    <>
      <Prose>In the six-week AIDS study, patients reported better appetite. The label describes weight improvement as a trend. Those are different outcomes even for someone who urgently needs both. [1, §14]</Prose>
      <Prose>A lifter wants to know how much lean tissue they’ll add. This trial can’t tell them. A dispensary edible also can’t inherit the evidence for a prescription capsule. [1, 2]</Prose>
    </>
  );
}
