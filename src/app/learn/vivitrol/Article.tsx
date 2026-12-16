import { EvidenceBadge } from "@/components/EvidenceBadge";
import { Prose } from "@/components/Prose";

export const reviewed = "2026-12-16";
export const title = "What a monthly naltrexone shot can change";
export const sources = [
  { name: "NIAAA · Treatment for Alcohol Problems, Finding and Getting Help", url: "https://www.niaaa.nih.gov/publications/brochures-and-fact-sheets/treatment-alcohol-problems-finding-and-getting-help" },
];

export function Reputation() {
  return (
    <>
      <Prose>NIAAA describes naltrexone as a medicine that can reduce the urge to drink. That modest word “can” matters when someone tells you the injection will make Friday night easy. [2]</Prose>
      <Prose>Imagine walking back into the same bar, with the same friends and the same tab already open. Medication is one piece of what happens next.</Prose>
    </>
  );
}

export function Label() {
  return (
    <>
      <Prose>“Patients should not be actively drinking at the time of initial VIVITROL administration” [1, Indications and Usage]</Prose>
      <Prose size="base">The alcohol indication requires the ability to abstain as an outpatient beforehand. The other indication is “prevention of relapse to opioid dependence, following opioid detoxification”. Both include psychosocial support. [1, §1]</Prose>
      <Prose size="base"><strong>Frequency.</strong> A healthcare professional administers the injection every four weeks or monthly. [1]</Prose>
      <EvidenceBadge grade="high-risk" />
      <Prose size="base"><strong>Safety.</strong> No boxed warning. Starting with opioids still on board can precipitate severe withdrawal. Reduced opioid tolerance increases overdose vulnerability as blockade wears off, after missed treatment or after stopping. [1]</Prose>
      <Prose size="base"><strong>Access.</strong> US prescription only, unscheduled. Clinic visits and assessment of recent opioid exposure matter, including prescribed pain medicines. The label lists no REMS program. [1]</Prose>
    </>
  );
}

export function Verdict() {
  return (
    <>
      <Prose>Overall, heavy drinking days fell more with Vivitrol than with placebo. The 53 people already abstinent for a week also had better odds of staying abstinent. The same pattern wasn’t evident in the group still drinking before treatment. [1, §14]</Prose>
      <Prose>That leaves plenty of uncertainty about one person’s cravings. The injection doesn’t treat alcohol withdrawal. A plan for medical withdrawal care, when needed, is separate. [1, 2]</Prose>
    </>
  );
}
