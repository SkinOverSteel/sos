import Link from "next/link";
import { EvidenceBadge } from "@/components/EvidenceBadge";
import { Prose } from "@/components/Prose";

export const reviewed = "2026-12-16";
export const title = "GHB, the gym and the Xyrem prescription";
export const sources = [
  { name: "MedlinePlus · Club drugs", url: "https://medlineplus.gov/clubdrugs.html" },
  { name: "CDC · Gamma Hydroxy Butyrate, MMWR (1990)", url: "https://www.cdc.gov/mmwr/preview/mmwrhtml/00001847.htm" },
  { name: "Parr et al. · Alcohol ingestion and muscle protein synthesis after exercise, PLOS ONE (2014)", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3922864/" },
  { name: "Maski et al. · American Academy of Sleep Medicine guideline on central disorders of hypersomnolence", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8636351/" },
  { name: "MedlinePlus · Sodium oxybate and cataplexy", url: "https://medlineplus.gov/druginfo/meds/a605032.html" },
];

export function Reputation() {
  return (
    <>
      <Prose>
        It’s late on NE 11th Street in Miami. You’re out with the same people
        who spot you on leg day. You’ve been drinking soda water all night
        because you care about recovery. Someone brings up GHB and sleep.
        Where did that connection come from?
      </Prose>
      <Prose>
        MedlinePlus lists GHB among club drugs. The gym connection goes back
        decades. In 1990, the CDC reported that sellers were already pitching
        GHB to bodybuilders and promoting it for sleep and weight control. [2, 3]{" "}
        <Link prefetch={false} href="/learn/ghb-supplement-years">Read the supplement-store history →</Link>
      </Prose>
      <EvidenceBadge grade="emerging" />
      <Prose size="base">
        There’s a real study behind the gym shorthand that alcohol costs you
        gains. In eight active men, muscle protein synthesis after exercise was
        24% lower with alcohol plus protein than with protein alone. The men
        drank heavily, around 12 standard drinks by the study’s measure.
        Researchers measured hours of recovery. They didn’t measure muscle lost
        over a season or the effect of one beer. [4]
      </Prose>
    </>
  );
}

export function Label() {
  return (
    <>
      <Prose>
        “Xyrem is indicated for the treatment of cataplexy or excessive daytime
        sleepiness (EDS) in patients 7 years of age and older with narcolepsy.” [1, §1]
      </Prose>
      <Prose size="base">
        <strong>What’s in it.</strong> Sodium oxybate is the sodium salt of GHB.
        Xyrem is Schedule III. Illicit GHB falls under Schedule I. The adult
        label describes two doses per night for this formulation. [1, §§2, 5, 9]
      </Prose>
      <EvidenceBadge grade="high-risk" />
      <Prose size="base">
        <strong>Boxed warning.</strong> Central nervous system depression, abuse
        and misuse. Even at prescribed doses, some adults in trials experienced
        dangerously slowed breathing. The label contraindicates combining
        Xyrem with alcohol or sedative sleep medicines. [1, §§4–5]
      </Prose>
      <Prose size="base">
        <strong>Access.</strong> The XYWAV and XYREM REMS requires a certified
        prescriber, patient enrollment and documentation of safe use. Only the
        certified central pharmacy can dispense and ship Xyrem. [1, §5.3]
      </Prose>
    </>
  );
}

export function Verdict() {
  return (
    <>
      <Prose>
        Imagine your knees suddenly buckling while you’re awake. That brief
        loss of muscle strength is one way cataplexy can feel. Two adult
        trials counted how often attacks happened. The American Academy of
        Sleep Medicine gives sodium oxybate a strong recommendation for adult
        narcolepsy and a conditional one for children. [1, §14] [5, 6]
      </Prose>
      <Prose>
        For a bodybuilder trying to sleep after a night out, those trials leave
        the central question unanswered. They tell us nothing about muscle
        growth or next-day training. Skipping alcohol avoids one dangerous
        interaction. GHB alone can still suppress breathing and cause coma. [1, §5] [3]
      </Prose>
    </>
  );
}
