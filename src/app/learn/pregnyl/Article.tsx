import { EvidenceBadge } from "@/components/EvidenceBadge";
import { Prose } from "@/components/Prose";

export const reviewed = "2026-12-17";
export const title = "Can hCG protect fertility on testosterone?";
export const sources = [
  { name: "Anawalt · Diagnosis and management of anabolic androgenic steroid use", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6517163/" },
  { name: "Ramasamy et al. · Preserving fertility in the hypogonadal patient", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4378070/" },
];

export function Reputation() {
  return (
    <>
      <Prose>There’s a reason men pay attention to size here. Testosterone use can suppress sperm production and the testes can shrink. Anawalt describes men using hCG to prevent that change. It mimics a hormone signal that stimulates testosterone production in the testes. [2]</Prose>
      <Prose>A review describes 26 men who received hCG alongside testosterone. None had a sperm count of zero during follow-up. That small retrospective series gives the idea some support. It can’t predict a pregnancy for the couple reading it. [3]</Prose>
    </>
  );
}

export function Label() {
  return (
    <>
      <Prose>“Selected cases of hypogonadotropic hypogonadism (hypogonadism secondary to a pituitary deficiency) in males.” [1, Indications and Usage]</Prose>
      <Prose>The label also covers certain undescended testes before puberty and induction of ovulation and pregnancy in selected women. It explicitly rejects the weight-loss claim. [1]</Prose>
      <Prose size="base"><strong>Frequency.</strong> The male hypogonadism regimens describe intramuscular injections two or three times weekly depending on the phase. [1]</Prose>
      <EvidenceBadge grade="high-risk" />
      <Prose size="base"><strong>Safety.</strong> No boxed warning. Fluid retention, breast enlargement in males and serious allergic reactions are reported. Ovulation treatment carries a risk of ovarian hyperstimulation. [1]</Prose>
      <Prose size="base"><strong>Access.</strong> Prescription only, no REMS listed. The mixed product requires refrigeration. Fertility treatment may involve repeated testing. [1]</Prose>
    </>
  );
}

export function Verdict() {
  return (
    <>
      <Prose>A missing pituitary signal is a specific reason a man might receive this prescription. A plan to stay fertile through years of testosterone use goes beyond that indication. [1–3]</Prose>
      <Prose>If having a child matters, the useful conversation starts with the timeline and a semen analysis. Testicular size can’t tell you how many sperm are present, how well they move or how those results will change over time. [2, 3]</Prose>
    </>
  );
}
