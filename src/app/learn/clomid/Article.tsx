import { EvidenceBadge } from "@/components/EvidenceBadge";
import { Prose } from "@/components/Prose";

export const reviewed = "2026-12-17";
export const title = "Clomid after steroids and the meaning of “back to normal”";
export const sources = [
  { name: "Anawalt · Diagnosis and management of anabolic androgenic steroid use", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6517163/" },
  { name: "Ramasamy et al. · Preserving fertility in the hypogonadal patient", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4378070/" },
];

export function Reputation() {
  return (
    <>
      <Prose>The appeal is easy to see if you want kids. Clomiphene can raise the signals that tell functioning testes to make testosterone. Specialists have considered it for selected men after prolonged steroid exposure. [2, 3]</Prose>
      <Prose>Now picture two messages from the lab. One says your testosterone came up. The other says how many sperm were in the sample. You need the second result to know what happened to your count. [3]</Prose>
    </>
  );
}

export function Label() {
  return (
    <>
      <Prose>“Clomiphene citrate is indicated for the treatment of ovulatory dysfunction in women desiring pregnancy.” [1, Indications and Usage]</Prose>
      <Prose size="base"><strong>Frequency.</strong> Daily during a five-day course for ovulation induction. There is no labeled male schedule. [1]</Prose>
      <EvidenceBadge grade="high-risk" />
      <Prose size="base"><strong>Safety.</strong> No boxed warning. The label warns about ovarian hyperstimulation and potentially irreversible visual disturbances. For changes such as flashes, spots or blurring, the label calls for discontinuation and prompt eye evaluation. [1]</Prose>
      <Prose size="base"><strong>Access.</strong> Prescription only, no REMS listed. The labeled use requires evaluation for other barriers to pregnancy and assessment between courses. [1]</Prose>
    </>
  );
}

export function Verdict() {
  return (
    <>
      <Prose>There is a legitimate off-label question for a man facing infertility after steroids. The label itself says there are no adequate or well-controlled studies demonstrating effectiveness in male infertility. [1–3]</Prose>
      <Prose>For a couple deciding how long to keep trying, a higher testosterone result can feel like an answer. It still can’t say how soon sperm production will recover or whether treatment will lead to pregnancy. [2, 3]</Prose>
    </>
  );
}
