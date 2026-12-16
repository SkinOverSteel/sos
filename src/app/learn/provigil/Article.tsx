import { EvidenceBadge } from "@/components/EvidenceBadge";
import { Prose } from "@/components/Prose";

export const reviewed = "2026-12-16";
export const title = "Provigil and the morning after an all-nighter";
export const sources = [
  { name: "Kim · Practical Use and Risk of Modafinil, a Novel Waking Drug", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3286657/" },
];

export function Reputation() {
  return (
    <>
      <Prose>Researchers have documented interest among healthy people trying to stay alert or push through fatigue. You can see the appeal when checkout is at eleven and the last set ended at five. [2]</Prose>
      <Prose>Feeling awake, reacting fast enough to brake and having recovered from a hard week of training are three different promises.</Prose>
    </>
  );
}

export function Label() {
  return (
    <>
      <Prose>“PROVIGIL is indicated to improve wakefulness in adult patients with excessive sleepiness associated with narcolepsy, obstructive sleep apnea (OSA), or shift work disorder (SWD).” [1, Indications and Usage]</Prose>
      <Prose size="base"><strong>Frequency.</strong> Once a day on the applicable schedule. [1]</Prose>
      <EvidenceBadge grade="high-risk" />
      <Prose size="base"><strong>Safety.</strong> No boxed warning. Serious skin reactions and psychiatric symptoms are possible. Sleepiness can persist even during treatment. [1]</Prose>
      <Prose size="base"><strong>Access.</strong> Schedule IV. For obstructive sleep apnea the label calls for continued attention to airway treatment, including CPAP when appropriate. The label lists no REMS program. [1]</Prose>
    </>
  );
}

export function Verdict() {
  return (
    <>
      <Prose>Someone treating sleep apnea can still struggle to stay awake. Provigil addresses that symptom. It leaves the airway problem itself untreated. Working a night shift also doesn’t establish a diagnosis of shift work disorder. [1, §§1, 14]</Prose>
      <Prose>For the person deciding who gets the rental car keys after a weekend out, the label offers no clearance to drive. It specifically warns that wakefulness may fall short of normal. [1, §5]</Prose>
    </>
  );
}
