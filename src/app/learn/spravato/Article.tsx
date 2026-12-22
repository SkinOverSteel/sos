import Link from "next/link";
import { Prose } from "@/components/Prose";
import { EvidenceBadge } from "@/components/EvidenceBadge";

export const reviewed = "2026-12-16";
export const title = "Ketamine therapy for depression and the Spravato label";
export const sources = [
  { name: "Yale Medicine · How Ketamine Drug Helps with Depression (club drug history)", url: "https://www.yalemedicine.org/news/ketamine-depression" },
  { name: "FDA · Compounding risk alerts, October 2023 and February 2022 (ketamine)", url: "https://www.fda.gov/drugs/human-drug-compounding/compounding-risk-alerts" },
  { name: "Anand et al. · Ketamine versus ECT for Nonpsychotic Treatment-Resistant Major Depression, NEJM (IV ketamine trial)", url: "https://doi.org/10.1056/NEJMoa2302399" },
];

export function Reputation() {
  return (
    <>
      <Prose>Yale Medicine describes a reasonable worry. If ketamine has been sold as “Special K” and misused in clubs, what changes when a clinic offers it for depression? [2]</Prose>
      <Prose>Start with what’s in the room. An IV bag of ketamine, a compounded tablet at home and a nasal device marked Spravato can all appear under “ketamine therapy.” Only the last one carries the depression indications here. [1–4]</Prose>
    </>
  );
}

export function Label() {
  return (
    <>
      <Prose>“Treatment-resistant depression (TRD) in adults as monotherapy or in conjunction with an oral antidepressant” [1, §1]</Prose>
      <Prose>“Depressive symptoms in adults with major depressive disorder (MDD) with acute suicidal ideation or behavior in conjunction with an oral antidepressant” [1, §1]</Prose>
      <Prose size="base"><strong>Schedule III · Frequency.</strong> TRD visits range from twice per week to once every two weeks. The second indication specifies twice per week for four weeks. [1, §2]</Prose>
      <EvidenceBadge grade="high-risk" />
      <Prose size="base"><strong>Boxed warning.</strong> Sedation, dissociation, respiratory depression, abuse and misuse, and suicidal thoughts and behaviors. The last warning concerns antidepressant use in children and young adults. Spravato is approved for adults only. [1, §5]</Prose>
      <Prose size="base"><strong>Access.</strong> The Spravato REMS requires certified sites and pharmacies, outpatient enrollment and supervised use. “Monitor patients for at least two hours after administration.” Time off work and a ride home add to the cost of each visit. [1, §§5, 17]</Prose>
    </>
  );
}

export function Verdict() {
  return (
    <>
      <Prose>For an adult with treatment-resistant depression, the nasal spray can be a stand-alone treatment. For the acute indication, the oral antidepressant is part of the label. IV ketamine for depression is off-label. A take-home compounded product has no FDA approval for depression. [1–4]</Prose>
      <Prose>In the acute trials, people receiving Spravato plus standard care had a larger drop in depression scores at 24 hours than those receiving placebo plus standard care. A lower score does not establish that someone is safe to go home. “The effectiveness of SPRAVATO in preventing suicide or in reducing suicidal ideation or behavior has not been demonstrated.” Hospital care may still be necessary. [1, §§1, 14]</Prose>
      <Prose>For the acute indication, evidence beyond four weeks remains limited. If you’re in immediate danger, call emergency services. <Link prefetch={false} href="/support">Get support now →</Link></Prose>
    </>
  );
}
