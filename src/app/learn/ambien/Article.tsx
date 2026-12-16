import { EvidenceBadge } from "@/components/EvidenceBadge";
import { Prose } from "@/components/Prose";

export const reviewed = "2026-12-16";
export const title = "Ambien and the flight home";
export const sources = [
  { name: "MedlinePlus · Zolpidem, sleep behaviors and next-day impairment", url: "https://medlineplus.gov/druginfo/meds/a693025.html" },
];

export function Reputation() {
  return (
    <>
      <Prose>The appeal is a clean cut from wide awake to asleep. The patient information has a stranger detail. People have made food, driven or had sex while partly asleep and later had no memory of it. [2]</Prose>
      <Prose>If someone seems confused or only partly awake, stop sexual activity. A person who can’t understand what’s happening can’t give consent.</Prose>
    </>
  );
}

export function Label() {
  return (
    <>
      <Prose>“AMBIEN (zolpidem tartrate) is indicated for the short-term treatment of insomnia characterized by difficulties with sleep initiation.” [1, Indications and Usage]</Prose>
      <Prose size="base"><strong>Frequency.</strong> Once per night at most, over a short course. This is the immediate-release label. [1]</Prose>
      <EvidenceBadge grade="high-risk" />
      <Prose size="base"><strong>Boxed warning.</strong> Complex sleep behaviors can cause serious injury or death. A prior episode on Ambien rules out further use. Alcohol increases impairment. [1]</Prose>
      <Prose size="base"><strong>Access.</strong> Schedule IV. The label assumes a full night available for sleep, a real limitation with an early flight. The label lists no REMS program. [1]</Prose>
    </>
  );
}

export function Verdict() {
  return (
    <>
      <Prose>The supporting trials lasted four to five weeks and measured how quickly people fell asleep. Someone with persistent insomnia needs the cause evaluated. [1, §§1, 5]</Prose>
      <Prose>A short night in a hotel leaves a separate question. Can you safely handle the drive to the airport? Falling asleep sooner doesn’t establish fitness to drive the next morning. [1, 2]</Prose>
    </>
  );
}
