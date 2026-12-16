import { EvidenceBadge } from "@/components/EvidenceBadge";
import { Prose } from "@/components/Prose";

export const reviewed = "2026-12-16";
export const title = "Does taking Suboxone count as recovery?";
export const sources = [
  { name: "CDC · Treatment of substance use disorders and stigma", url: "https://www.cdc.gov/overdose-prevention/treatment/index.html" },
];

export function Reputation() {
  return (
    <>
      <Prose>The CDC addresses stigma in recovery and recognizes buprenorphine as an effective medication for opioid use disorder. The confusing part is real. Buprenorphine itself acts at opioid receptors. [1] [2]</Prose>
      <Prose>Ask a better question at Sunday breakfast. How’s the person doing? A prescription on the bathroom shelf can’t answer that for you.</Prose>
    </>
  );
}

export function Label() {
  return (
    <>
      <Prose>“SUBOXONE sublingual film is indicated for treatment of opioid dependence.” [1, Indications and Usage]</Prose>
      <Prose size="base"><strong>Frequency.</strong> Maintenance generally uses a single daily dose. Starting care is a separate clinical process. [1]</Prose>
      <EvidenceBadge grade="high-risk" />
      <Prose size="base"><strong>Safety.</strong> No boxed warning. Combining buprenorphine with alcohol, benzodiazepines or other sedatives can cause fatal respiratory depression. Suddenly stopping can cause withdrawal. [1]</Prose>
      <Prose size="base"><strong>Access.</strong> Schedule III. Early follow-up and limited refills can mean repeated appointments. The label lists no REMS program. [1]</Prose>
    </>
  );
}

export function Verdict() {
  return (
    <>
      <Prose>Physical dependence during treatment is possible. It doesn’t tell you that someone is compulsively using drugs or that their treatment has failed. The film’s indication is opioid dependence. Other buprenorphine formulations have their own labels. [1, 2]</Prose>
      <Prose>The right length of treatment varies. The prescribing information sets no maximum maintenance duration. And the naloxone in the film doesn’t replace emergency overdose reversal medication. [1, §2]</Prose>
    </>
  );
}
