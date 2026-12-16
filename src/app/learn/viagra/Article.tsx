import { Prose } from "@/components/Prose";
import { EvidenceBadge } from "@/components/EvidenceBadge";

export const reviewed = "2026-12-16";
export const title = "Does Viagra increase desire?";
export const sources = [
  { name: "Harte & Meston · Recreational Use of Erectile Dysfunction Medications in Undergraduate Men in the United States, Table 2", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2909482/" },
  { name: "MedlinePlus · Sildenafil (sexual desire and erectile function)", url: "https://medlineplus.gov/druginfo/meds/a699015.html" },
  { name: "Mayo Clinic · Erectile dysfunction, Viagra and other oral medications (generic availability)", url: "https://www.mayoclinic.org/diseases-conditions/erectile-dysfunction/in-depth/erectile-dysfunction/art-20047821" },
];

export function Reputation() {
  return (
    <>
      <Prose>It’s easy to picture the appeal of a backup plan. If you’ve lost an erection once, the next time you might spend more time checking for it than enjoying sex.</Prose>
      <Prose>In Harte and Meston’s survey of US undergraduates, 20 recreational users of ED medicines cited firmer erections and 13 cited self-esteem. Those were reasons for trying the drugs. The survey couldn’t establish whether Viagra delivered either benefit for men without ED. [2]</Prose>
    </>
  );
}

export function Label() {
  return (
    <>
      <Prose>“VIAGRA is indicated for the treatment of erectile dysfunction.” [1, §1]</Prose>
      <Prose>“Sildenafil at recommended doses has no effect in the absence of sexual stimulation.” [1, §12.1]</Prose>
      <Prose size="base"><strong>Frequency.</strong> As needed. “Maximum recommended dosing frequency is once per day” [1, §2.1]</Prose>
      <Prose size="base"><strong>Access.</strong> US prescription only, unscheduled. No REMS or boxed warning. Generic sildenafil is available, so a brand price alone tells you little about the cost of treatment. [1, 4]</Prose>
      <EvidenceBadge grade="high-risk" />
      <Prose size="base">Nitrates and drugs such as riociguat are contraindicated because blood pressure can fall dangerously low. An erection lasting over four hours needs immediate medical attention. [1, §§4–5]</Prose>
    </>
  );
}

export function Verdict() {
  return (
    <>
      <Prose>Wanting sex and having trouble keeping an erection fits the problem Viagra treats. Having reliable erections and little interest in sex is a different question. Sildenafil helps blood flow during arousal. It doesn’t increase sexual desire. [1, 3]</Prose>
      <Prose>If the main worry is confidence, the survey leaves an important question open. Would the reassurance last on a day without the pill? The label’s erection studies can’t answer that either. [1, §14] [2]</Prose>
    </>
  );
}
