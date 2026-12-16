import { EvidenceBadge } from "@/components/EvidenceBadge";
import { Prose } from "@/components/Prose";

export const reviewed = "2026-12-16";
export const title = "Why Lyrica comes up in two very different conversations";
export const sources = [
  { name: "Hägg et al. · Current Evidence on Abuse and Misuse of Gabapentinoids", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7686181/" },
];

export function Reputation() {
  return (
    <>
      <Prose>Reports of recreational use are real. A review of gabapentinoid misuse draws on very different populations, including people already receiving addiction care. Those rates don’t describe everyone with a prescription. [2]</Prose>
      <Prose>Imagine a friend whose shingles rash cleared months ago but who still flinches when a shirt brushes their ribs. Pain like that can get lost when the conversation starts and ends with misuse.</Prose>
    </>
  );
}

export function Label() {
  return (
    <>
      <Prose>“Management of postherpetic neuralgia” [1, Indications and Usage]</Prose>
      <Prose size="base">That’s persistent pain after shingles. The label also covers diabetic peripheral nerve pain, neuropathic pain after spinal cord injury, fibromyalgia and adjunctive treatment of partial-onset seizures from one month of age. [1]</Prose>
      <Prose size="base"><strong>Frequency.</strong> Usually two or three divided doses daily in adults for the immediate-release product. Kidney function affects the schedule. [1]</Prose>
      <EvidenceBadge grade="high-risk" />
      <Prose size="base"><strong>Safety.</strong> No boxed warning. Breathing can slow, especially with opioids, other sedatives or underlying breathing problems. Abrupt discontinuation can cause withdrawal. [1]</Prose>
      <Prose size="base"><strong>Access.</strong> Schedule V. The prescriber needs to account for kidney function. The label lists no REMS program. [1]</Prose>
    </>
  );
}

export function Verdict() {
  return (
    <>
      <Prose>For nerve pain, a clinician can track whether pain eases enough to make daily life easier. Ordinary post-workout soreness and social anxiety are outside these US indications. [1]</Prose>
      <Prose>Schedule V still means controlled. It tells you nothing about whether somebody will keep breathing normally after combining sedatives. The individual risk depends on more than the name on the bottle. [1, 2]</Prose>
    </>
  );
}
