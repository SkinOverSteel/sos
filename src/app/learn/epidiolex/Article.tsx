import { EvidenceBadge } from "@/components/EvidenceBadge";
import { Prose } from "@/components/Prose";

export const reviewed = "2026-12-16";
export const title = "Does a prescription CBD drug validate the gummy aisle?";
export const sources = [
  { name: "FDA · What you need to know about cannabis-derived products, including CBD", url: "https://www.fda.gov/consumers/consumer-updates/what-you-need-know-and-what-were-working-find-out-about-products-containing-cannabis-or-cannabis" },
];

export function Reputation() {
  return (
    <>
      <Prose>The FDA describes CBD turning up in food, cosmetics and products sold with health claims. One drug approval can travel a long way once the name of the condition drops out of the conversation. [2]</Prose>
      <Prose>A person counting seizures and a lifter asking whether their elbows will hurt less tomorrow are asking entirely different questions.</Prose>
    </>
  );
}

export function Label() {
  return (
    <>
      <Prose>“EPIDIOLEX is indicated for the treatment of seizures associated with Lennox-Gastaut syndrome (LGS), Dravet syndrome (DS), or tuberous sclerosis complex (TSC) in patients 1 year of age and older.” [1, Indications and Usage]</Prose>
      <Prose size="base"><strong>Frequency.</strong> The oral solution has a twice-daily schedule. [1]</Prose>
      <EvidenceBadge grade="high-risk" />
      <Prose size="base"><strong>Safety.</strong> No boxed warning. The label warns of liver injury, sedation and interactions with other seizure medicines. Alcohol can add to sedation. [1]</Prose>
      <Prose size="base"><strong>Access.</strong> US prescription only, unscheduled. Blood tests for liver injury start before treatment and continue during it. The label lists no REMS program. [1]</Prose>
    </>
  );
}

export function Verdict() {
  return (
    <>
      <Prose>The trials counted specific seizure types in people with these diagnoses. Fewer drop seizures can change how a family plans an ordinary afternoon. That’s the benefit the evidence grade belongs to. [1, §14]</Prose>
      <Prose>The trials didn’t test retail gummies, soreness after training or whether you’ll sleep through a noisy hotel night. The ingredient name alone can’t answer any of those questions. [1, 2]</Prose>
    </>
  );
}
