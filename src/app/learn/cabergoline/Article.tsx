import { EvidenceBadge } from "@/components/EvidenceBadge";
import { Prose } from "@/components/Prose";

export const reviewed = "2026-12-17";
export const title = "Cabergoline, prolactin and the promise of a second round";
export const sources = [
  { name: "Hollander et al. · Cabergoline in the treatment of male orgasmic disorder", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4822480/" },
];

export function Reputation() {
  return (
    <>
      <Prose>It takes you a long time to reach orgasm. Your friend has no trouble getting there and wants a shorter wait afterward. The two of you may have seen the same study passed around as an answer. [2]</Prose>
      <Prose>In a clinic chart review, 87 of 131 men treated for delayed or absent orgasm reported improvement. There was no placebo group. The researchers didn’t time how soon healthy men could have sex again. [2]</Prose>
    </>
  );
}

export function Label() {
  return (
    <>
      <Prose>“CABERGOLINE is an ergot derivative indicated for the treatment of hyperprolactinemic disorders, either idiopathic or due to pituitary adenomas in adults.” [1, §1]</Prose>
      <Prose size="base"><strong>Frequency.</strong> Twice weekly for the labeled disorder. [1]</Prose>
      <EvidenceBadge grade="high-risk" />
      <Prose size="base"><strong>Safety.</strong> No boxed warning. Heart valve disease and uncontrolled hypertension are contraindications. Watch for dizziness on standing and new compulsive urges around sex, gambling or spending. [1]</Prose>
      <Prose size="base"><strong>Access.</strong> Prescription only, no REMS listed. The label calls for a heart evaluation including an echocardiogram before treatment and repeat imaging every six to twelve months or sooner if indicated. [1]</Prose>
    </>
  );
}

export function Verdict() {
  return (
    <>
      <Prose>A diagnosed prolactin disorder gives the prescriber a specific condition to treat. The chart review raises a question about men who struggle to reach orgasm. It leaves the second-round claim unanswered. [1, 2]</Prose>
      <Prose>Here’s the part worth telling a partner. If sex starts feeling hard to resist even when it costs you money, sleep or trust, report that change promptly to the prescriber. A sudden increase in urges can be a side effect. [1, §5.5]</Prose>
    </>
  );
}
