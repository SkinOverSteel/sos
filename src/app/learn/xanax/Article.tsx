import { EvidenceBadge } from "@/components/EvidenceBadge";
import { Prose } from "@/components/Prose";

export const reviewed = "2026-12-16";
export const title = "Xanax and the difference between nerves and panic";
export const sources = [
  { name: "Ait-Daoud et al. · A Review of Alprazolam Use, Misuse, and Withdrawal", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5846112/" },
];

export function Reputation() {
  return (
    <>
      <Prose>The familiar story starts with wanting relief fast. A clinical review describes why alprazolam’s rapid effects and withdrawal profile matter to patients and to people using it outside medical care. [2]</Prose>
      <Prose>Somebody who has missed work for fear of another panic attack deserves more than a lecture about party drugs. Somebody nervous about a first date deserves an honest account of the downside.</Prose>
    </>
  );
}

export function Label() {
  return (
    <>
      <Prose>“treatment of panic disorder (PD), with or without agoraphobia in adults.” [1, Indications and Usage]</Prose>
      <Prose size="base">The other indication is “acute treatment of generalized anxiety disorder (GAD) in adults.” [1]</Prose>
      <Prose size="base"><strong>Frequency.</strong> The immediate-release label describes three times daily at initiation for both conditions. [1]</Prose>
      <EvidenceBadge grade="high-risk" />
      <Prose size="base"><strong>Boxed warning.</strong> Opioids can compound sedation and suppress breathing, with fatal consequences. Abuse, misuse, addiction, physical dependence and potentially life-threatening withdrawal are explicit warnings. Alcohol adds risk. [1]</Prose>
      <Prose size="base"><strong>Access.</strong> Schedule IV. Continued treatment requires reassessment. Abrupt discontinuation after regular use can be dangerous. The label lists no REMS program. [1]</Prose>
    </>
  );
}

export function Verdict() {
  return (
    <>
      <Prose>The panic trials evaluated diagnosed patients. They can’t tell you how a borrowed tablet will affect judgment or memory on a night out. [1, §14]</Prose>
      <Prose>Physical dependence can develop during prescribed care. That alone doesn’t establish addiction. Someone struggling between doses deserves medical help with withdrawal risk, free of assumptions about how they got there. [1, 2]</Prose>
    </>
  );
}
