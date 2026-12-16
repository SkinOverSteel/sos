import { EvidenceBadge } from "@/components/EvidenceBadge";
import { Prose } from "@/components/Prose";

export const reviewed = "2026-12-16";
export const title = "What’s on a prescription methamphetamine label?";
export const sources = [
  { name: "MedlinePlus · Club drugs", url: "https://medlineplus.gov/clubdrugs.html" },
  { name: "American Academy of Pediatrics · ADHD clinical practice guideline, recommendations 5b and 5c", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7067282/" },
  { name: "Punja et al. · Amphetamines for ADHD in children and adolescents, Cochrane review", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10329868/" },
  { name: "21 CFR §1306.12 · Federal Schedule II prescription refill rules", url: "https://www.law.cornell.edu/cfr/text/21/1306.12" },
];

export function Reputation() {
  return (
    <>
      <Prose>
        The sun’s coming up over the MacArthur Causeway. You’re headed home
        from the club as the first cyclists head out. You haven’t had a drink.
        You’re also hours short on sleep. Those are two separate facts.
      </Prose>
      <Prose>
        If the only place you’ve heard the word “meth” is in a conversation
        about staying out for another night, seeing it in an ADHD discussion
        can be jarring. MedlinePlus lists methamphetamine among club drugs.
        The prescription tablet carries an addiction warning of its own. [1, 2]
      </Prose>
      <Prose>
        The question worth asking about a prescription is precise. Who was
        this particular tablet approved to treat, and how much of the evidence
        people cite actually studied it?
      </Prose>
    </>
  );
}

export function Label() {
  return (
    <>
      <Prose>
        The Dr. Reddy’s tablet label specifies “the treatment of Attention
        Deficit Hyperactivity Disorder (ADHD) in pediatric patients 6 years of
        age and older.” [1, §1]
      </Prose>
      <Prose size="base">
        <strong>Schedule II · Frequency.</strong> The label describes use
        “once daily or in two divided doses daily.” It calls for cardiac
        screening and monitoring of blood pressure, pulse and growth. [1, §§2, 5, 9]
      </Prose>
      <EvidenceBadge grade="high-risk" />
      <Prose size="base">
        <strong>Boxed warning.</strong> “METHAMPHETAMINE has a high potential
        for abuse and misuse, which can lead to the development of a substance
        use disorder, including addiction.” Misuse can lead to overdose and
        death. The label also warns of new psychotic or manic symptoms even
        at prescribed doses. [1, §5]
      </Prose>
      <Prose size="base">
        <strong>Access.</strong> This label lists no restricted REMS program.
        Federal law prohibits refills of Schedule II prescriptions. Continued
        treatment requires a new prescription for each fill. [1, 5]
      </Prose>
    </>
  );
}

export function Verdict() {
  return (
    <>
      <Prose>
        The American Academy of Pediatrics finds strong evidence for stimulants
        as a class in school-age ADHD. The distinction matters here. A Cochrane
        review of 23 trials covered dexamphetamine, lisdexamfetamine and mixed
        amphetamine salts. It gives us no separate estimate of benefit for
        methamphetamine tablets. That gap explains the thin grade for
        drug-specific evidence here. [3, 4]
      </Prose>
      <Prose>
        The pediatric indication offers no evidence that this tablet makes an
        adult safer to drive home, train on little sleep or stay out longer.
        The label leaves the comparative question open, too. It doesn’t tell
        a family whether this particular tablet would work better for their
        child than another ADHD medicine. [1, 3, 4]
      </Prose>
    </>
  );
}
