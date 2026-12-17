import { EvidenceBadge } from "@/components/EvidenceBadge";
import { Prose } from "@/components/Prose";

export const reviewed = "2026-12-17";
export const title = "Anastrozole and the urge to get estradiol as low as possible";
export const sources = [
  { name: "Anawalt · Diagnosis and management of anabolic androgenic steroid use", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6517163/" },
  { name: "Finkelstein et al. · Gonadal steroids and sexual function in men", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4142768/" },
];

export function Reputation() {
  return (
    <>
      <Prose>A tender spot behind a nipple can make a convincing case for doing something quickly. Anawalt describes men using aromatase inhibitors alongside anabolic steroids to prevent breast enlargement. His review found that strategy unproven. [2]</Prose>
      <Prose>Anastrozole blocks a step that converts androgens to estrogens. A separate experiment in men found that deficiencies of both testosterone and estradiol contributed to declines in sexual function. That complicates the idea that lower is always better. [1, 3]</Prose>
    </>
  );
}

export function Label() {
  return (
    <>
      <Prose>“ARIMIDEX is indicated for adjuvant treatment of postmenopausal women with hormone receptor-positive early breast cancer.” [1, §1.1]</Prose>
      <Prose>The label also covers certain advanced or metastatic breast cancers in postmenopausal women, including progression after tamoxifen. [1, §§1.2–1.3]</Prose>
      <Prose size="base"><strong>Frequency.</strong> Once daily in the breast cancer indications. [1]</Prose>
      <EvidenceBadge grade="high-risk" />
      <Prose size="base"><strong>Safety.</strong> No boxed warning. Bone density can fall. The label also flags elevated cholesterol and ischemic events in women with pre-existing ischemic heart disease. [1]</Prose>
      <Prose size="base"><strong>Access.</strong> Prescription only, no REMS listed. Bone density and cholesterol monitoring can mean additional testing. [1]</Prose>
    </>
  );
}

export function Verdict() {
  return (
    <>
      <Prose>For a woman with hormone-sensitive breast cancer, reducing estrogen can be the point of treatment. A man trying to keep his sex drive while using testosterone has a different goal. [1–3]</Prose>
      <Prose>A breast symptom deserves an examination. A lab flag alone can’t establish what caused it. Neither the cancer trials nor the hormone experiment gives lifters an ideal estradiol target for sex. [1–3]</Prose>
    </>
  );
}
